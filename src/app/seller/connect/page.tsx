import { Suspense } from "react"
import { SellerConnectForm } from "@/components/seller/seller-connect-form"

export default function SellerConnectPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-2xl space-y-4">
          <div className="h-9 w-64 animate-pulse rounded bg-muted" />
          <div className="h-64 w-full animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <SellerConnectForm />
    </Suspense>
  )
}
