import { Suspense } from "react"
import { BrowsePage } from "@/components/marketplace/browse-page"
import { ItemGridSkeleton } from "@/components/marketplace/item-grid"

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-9 w-64 animate-pulse rounded bg-muted" />
          <ItemGridSkeleton />
        </div>
      }
    >
      <BrowsePage
        title="Fresh recommendations"
        subtitle="Discover great finds from people nearby."
      />
    </Suspense>
  )
}
