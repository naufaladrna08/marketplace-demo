import { Suspense } from "react"
import { CreateItemForm } from "@/components/marketplace/create-item-form"
import { ItemGridSkeleton } from "@/components/marketplace/item-grid"

export default function CreateItemPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl space-y-4">
          <div className="h-9 w-56 animate-pulse rounded bg-muted" />
          <ItemGridSkeleton count={2} />
        </div>
      }
    >
      <CreateItemForm />
    </Suspense>
  )
}
