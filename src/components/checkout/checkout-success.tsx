"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  CheckCircle2,
  Clock3,
  Loader2,
  ReceiptText,
} from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { fetchOrder } from "@/lib/api"
import { formatPrice } from "@/lib/constants"
import type { Order } from "@/lib/types"

export function CheckoutSuccess() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")?.trim() ?? ""
  const listingId = searchParams.get("listing_id")?.trim() ?? ""

  const [order, setOrder] = useState<Order | null>(null)
  const [doneChecking, setDoneChecking] = useState(!sessionId)

  useEffect(() => {
    if (!sessionId) return
    let active = true
    let timer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0

    async function poll() {
      const result = await fetchOrder(sessionId)
      if (!active) return
      if (result) {
        setOrder(result)
        setDoneChecking(true)
        return
      }
      attempts += 1
      if (attempts < 5) {
        timer = setTimeout(poll, 1500)
      } else {
        setDoneChecking(true)
      }
    }

    poll()
    return () => {
      active = false
      if (timer) clearTimeout(timer)
    }
  }, [sessionId])

  const targetListingId = order?.listing_id ?? listingId

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-9" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Payment successful
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Thanks for your purchase! The seller has been paid through Stripe.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ReceiptText className="size-4" />
            Order confirmation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm">
          {order ? (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">Order ID</p>
                  <p className="break-all font-mono text-xs">{order.id}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium capitalize">{order.status}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Amount paid</p>
                  <p className="font-semibold">
                    {formatPrice(Number(order.amount_total) / 100)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Platform fee</p>
                  <p className="font-semibold">
                    {formatPrice(Number(order.platform_fee) / 100)}
                  </p>
                </div>
                {order.buyer_email ? (
                  <div className="sm:col-span-2">
                    <p className="text-muted-foreground">Receipt email</p>
                    <p className="font-medium">{order.buyer_email}</p>
                  </div>
                ) : null}
              </div>
            </>
          ) : doneChecking ? (
            <p className="flex items-start gap-2 text-muted-foreground">
              <Clock3 className="mt-0.5 size-4 shrink-0" />
              Your payment succeeded. The order confirmation is still being
              recorded — refresh this page in a moment to see the saved order.
            </p>
          ) : (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Recording your order...
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            {targetListingId ? (
              <Link
                href={`/item/${targetListingId}`}
                className={buttonVariants({ variant: "default" })}
              >
                View listing
              </Link>
            ) : null}
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to Marketplace
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
