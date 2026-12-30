"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fetchSellerStatus } from "@/lib/api"
import type { SellerStatus } from "@/lib/types"
import { isValidEmail } from "@/lib/validation"
import { cn } from "@/lib/utils"

export function SellerConnectForm() {
  const searchParams = useSearchParams()
  const initialEmail = searchParams.get("email")?.trim().toLowerCase() ?? ""
  const returned = searchParams.get("return") === "1"
  const refreshed = searchParams.get("refresh") === "1"

  const [email, setEmail] = useState(initialEmail)
  const [status, setStatus] = useState<SellerStatus | null>(null)
  const [checking, setChecking] = useState(Boolean(initialEmail))
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!initialEmail) return
    let active = true
    fetchSellerStatus(initialEmail).then((result) => {
      if (!active) return
      setStatus(result)
      setChecking(false)
    })
    return () => {
      active = false
    }
  }, [initialEmail])

  async function handleCheckStatus() {
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.")
      return
    }
    setError(null)
    setChecking(true)
    try {
      const result = await fetchSellerStatus(email)
      setStatus(result)
    } finally {
      setChecking(false)
    }
  }

  async function handleConnect(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.")
      return
    }

    setError(null)
    setConnecting(true)
    try {
      const response = await fetch("/api/stripe/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      })
      const data = (await response.json()) as {
        error?: string
        url?: string
        onboarded?: boolean
      }

      if (!response.ok) {
        throw new Error(data.error || "Could not start Stripe onboarding.")
      }

      if (data.onboarded) {
        setStatus({
          email: email.trim().toLowerCase(),
          onboarded: true,
          stripe_account_id: null,
          charges_enabled: true,
          details_submitted: true,
        })
        setConnecting(false)
        return
      }

      if (!data.url) {
        throw new Error("Stripe did not return an onboarding link.")
      }

      window.location.assign(data.url)
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not start Stripe onboarding.",
      )
      setConnecting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Sparkles className="size-3.5" />
          Seller payouts
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Connect with Stripe
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Connect a Stripe account to receive payouts when buyers purchase your
          listings. Use the same email you put on your listings.
        </p>
      </div>

      {returned || refreshed ? (
        <div
          className={cn(
            "flex items-start gap-2 rounded-xl border p-4 text-sm",
            status?.onboarded
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
          )}
        >
          {status?.onboarded ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <p>
            {status?.onboarded
              ? "Stripe onboarding is complete. Your listings now show a Buy Now button."
              : refreshed
                ? "Your onboarding link expired. Click Connect with Stripe to continue where you left off."
                : "Onboarding isn't finished yet. Complete the remaining Stripe steps to enable Buy Now on your listings."}
          </p>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Seller email</CardTitle>
          <CardDescription>
            We use this email to match your Stripe account with your listings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleConnect} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="stripe-email">Email on your listings</Label>
              <Input
                id="stripe-email"
                type="email"
                placeholder="seller@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(error)}
              />
            </div>

            {error ? (
              <p className="flex items-center gap-1.5 text-sm text-destructive">
                <AlertCircle className="size-4" />
                {error}
              </p>
            ) : null}

            {checking ? (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Checking Stripe status...
              </p>
            ) : status?.onboarded ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>
                  Stripe account connected. Buy Now is enabled for listings
                  using <strong>{status.email}</strong>.
                </span>
              </div>
            ) : status?.stripe_account_id ? (
              <p className="text-sm text-muted-foreground">
                Stripe account created, but onboarding or verification still
                needs attention. Click Connect with Stripe to finish or update
                your details.
              </p>
            ) : null}

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="submit" size="lg" disabled={connecting}>
                {connecting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                {status?.onboarded
                  ? "Connected with Stripe"
                  : connecting
                    ? "Redirecting to Stripe..."
                    : "Connect with Stripe"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleCheckStatus}
                disabled={checking || connecting}
              >
                <RefreshCw className="size-4" />
                Check status
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link href="/create" className={buttonVariants({ variant: "outline" })}>
          Create a listing
        </Link>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Browse listings
        </Link>
      </div>
    </div>
  )
}
