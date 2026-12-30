import { Suspense } from "react"
import { CheckoutSuccess } from "@/components/checkout/checkout-success"

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-2xl space-y-4">
          <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-muted" />
          <div className="h-8 w-56 animate-pulse rounded bg-muted mx-auto" />
          <div className="h-56 w-full animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <CheckoutSuccess />
    </Suspense>
  )
}
