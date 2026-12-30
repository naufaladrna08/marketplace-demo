"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  ShoppingBag,
  Tag,
} from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  createCheckoutSession,
  fetchListing,
  fetchMessages,
  fetchSellerStatus,
  sendMessage,
} from "@/lib/api"
import {
  formatDate,
  formatPrice,
  getCategoryName,
} from "@/lib/constants"
import type { Listing, Message } from "@/lib/types"
import { isValidEmail } from "@/lib/validation"
import { cn } from "@/lib/utils"

export function ItemDetailSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="h-5 w-32 animate-pulse rounded bg-muted" />
      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div className="aspect-square w-full animate-pulse rounded-xl bg-muted" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-10 w-32 animate-pulse rounded bg-muted" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    </div>
  )
}

export function ItemDetail({ id }: { id: string }) {
  const [result, setResult] = useState<{
    id: string
    listing: Listing | null
    messages: Message[]
    sellerOnboarded: boolean
    error: string | null
  }>({
    id: "",
    listing: null,
    messages: [],
    sellerOnboarded: false,
    error: null,
  })

  const [checkingOut, setCheckingOut] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [buyerEmail, setBuyerEmail] = useState("")
  const [messageText, setMessageText] = useState("")
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    let active = true

    Promise.all([fetchListing(id), fetchMessages(id)])
      .then(async ([listingResult, messageResult]) => {
        const sellerStatus = listingResult
          ? await fetchSellerStatus(listingResult.seller_email)
          : null
        if (!active) return
        setResult({
          id,
          listing: listingResult,
          messages: messageResult,
          sellerOnboarded: Boolean(sellerStatus?.onboarded),
          error: null,
        })
      })
      .catch((err: unknown) => {
        if (active) {
          setResult({
            id,
            listing: null,
            messages: [],
            sellerOnboarded: false,
            error: err instanceof Error ? err.message : "Something went wrong.",
          })
        }
      })

    return () => {
      active = false
    }
  }, [id])

  const loading = result.id !== id
  const listing = loading ? null : result.listing
  const messages = loading ? [] : result.messages
  const sellerOnboarded = loading ? false : result.sellerOnboarded
  const loadError = loading ? null : result.error

  async function handleBuyNow() {
    if (!listing) return
    setCheckoutError(null)
    setCheckingOut(true)
    try {
      const { url } = await createCheckoutSession(listing.id)
      window.location.href = url
    } catch (err: unknown) {
      setCheckoutError(
        err instanceof Error ? err.message : "Could not start checkout.",
      )
      setCheckingOut(false)
    }
  }

  async function handleSendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!listing) return

    const errors: Record<string, string> = {}
    if (!isValidEmail(buyerEmail)) {
      errors.buyerEmail = "Enter a valid email address."
    }
    if (!messageText.trim()) {
      errors.message = "Write a message first."
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setFormError(null)
    setSent(false)
    setSending(true)

    try {
      const created = await sendMessage({
        listing_id: listing.id,
        buyer_email: buyerEmail.trim(),
        seller_email: listing.seller_email,
        message: messageText.trim(),
      })
      setResult((current) => ({
        ...current,
        messages: [...current.messages, created],
      }))
      setMessageText("")
      setSent(true)
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Could not send message.")
    } finally {
      setSending(false)
    }
  }

  if (loading) return <ItemDetailSkeleton />

  if (loadError) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-20 text-center">
        <AlertCircle className="size-10 text-destructive" />
        <div>
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">{loadError}</p>
        </div>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to Marketplace
        </Link>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-20 text-center">
        <ImageIcon className="size-10 text-muted-foreground" />
        <div>
          <h1 className="text-xl font-semibold">Listing not found</h1>
          <p className="text-sm text-muted-foreground">
            It may have been removed or the link is incorrect.
          </p>
        </div>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to Marketplace
        </Link>
      </div>
    )
  }

  const price = Number(listing.price)

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to listings
      </Link>

      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border bg-muted">
            {listing.sold ? (
              <span className="absolute left-3 top-3 z-10 rounded-full bg-black/80 px-3 py-1 text-sm font-semibold text-white">
                Sold
              </span>
            ) : null}
            {listing.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={listing.image_url}
                alt={listing.title}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-gradient-to-br from-muted to-secondary text-muted-foreground">
                <ImageIcon className="size-16" />
              </div>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                {listing.description || "The seller hasn't added a description."}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                {listing.title}
              </h1>
              <div className="mt-1 flex shrink-0 flex-wrap gap-1.5">
                {listing.sold ? (
                  <Badge className="bg-black text-white dark:bg-white dark:text-black">
                    Sold
                  </Badge>
                ) : null}
                <Badge>
                  <Tag className="size-3" />
                  {getCategoryName(listing.category)}
                </Badge>
              </div>
            </div>
            <p className="text-3xl font-bold tracking-tight text-primary">
              {formatPrice(Number.isFinite(price) ? price : 0)}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" />
                {listing.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4" />
                Posted {formatDate(listing.created_at)}
              </span>
            </div>
          </div>

          {listing.sold ? (
            <div className="rounded-xl border bg-muted/50 p-4 text-center text-sm font-medium text-muted-foreground">
              This item has been sold.
            </div>
          ) : sellerOnboarded ? (
            <div className="flex flex-col gap-2">
              <Button
                size="lg"
                className="w-full"
                onClick={handleBuyNow}
                disabled={checkingOut}
              >
                {checkingOut ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ShoppingBag className="size-4" />
                )}
                {checkingOut ? "Opening checkout..." : "Buy Now"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Secure checkout powered by Stripe
              </p>
              {checkoutError ? (
                <p className="flex items-center justify-center gap-1.5 text-sm text-destructive">
                  <AlertCircle className="size-4" />
                  {checkoutError}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
              Checkout isn&apos;t available because this seller hasn&apos;t
              connected Stripe payouts yet.{" "}
              <Link
                href={`/seller/connect?email=${encodeURIComponent(listing.seller_email)}`}
                className="font-medium text-primary hover:underline"
              >
                Connect with Stripe
              </Link>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Seller information</CardTitle>
              <CardDescription>Contact the seller directly</CardDescription>
            </CardHeader>
            <CardContent>
              <a
                href={`mailto:${listing.seller_email}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <Mail className="size-4" />
                {listing.seller_email}
              </a>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageCircle className="size-4" />
                Message the seller
              </CardTitle>
              <CardDescription>
                Ask a question or arrange a pickup.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSendMessage} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="buyer-email">Your email</Label>
                  <Input
                    id="buyer-email"
                    type="email"
                    placeholder="you@example.com"
                    value={buyerEmail}
                    onChange={(event) => setBuyerEmail(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.buyerEmail)}
                  />
                  {fieldErrors.buyerEmail ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.buyerEmail}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="message-text">Message</Label>
                  <Textarea
                    id="message-text"
                    rows={4}
                    placeholder={`Hi, is this ${listing.title} still available?`}
                    value={messageText}
                    onChange={(event) => {
                      setMessageText(event.target.value)
                      setSent(false)
                    }}
                    aria-invalid={Boolean(fieldErrors.message)}
                  />
                  {fieldErrors.message ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.message}
                    </p>
                  ) : null}
                </div>

                {formError ? (
                  <p className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="size-4" />
                    {formError}
                  </p>
                ) : null}

                {sent ? (
                  <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-4" />
                    Message sent to the seller.
                  </p>
                ) : null}

                <Button type="submit" disabled={sending} className="w-full">
                  {sending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {sending ? "Sending..." : "Send message"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {messages.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Messages ({messages.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "rounded-lg border bg-muted/40 p-3 text-sm",
                    )}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {message.buyer_email}
                      </span>
                      <span>{formatDate(message.created_at)}</span>
                    </div>
                    <p className="whitespace-pre-wrap">{message.message}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  )
}
