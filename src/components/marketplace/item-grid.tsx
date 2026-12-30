import { AlertCircle, PackageOpen } from "lucide-react"
import type { Listing } from "@/lib/types"
import { ItemCard } from "@/components/marketplace/item-card"

export function ItemGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border bg-card"
        >
          <div className="aspect-square w-full animate-pulse bg-muted" />
          <div className="space-y-2 p-3">
            <div className="h-5 w-20 animate-pulse rounded bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ItemGrid({
  listings,
  loading,
  error,
}: {
  listings: Listing[]
  loading: boolean
  error: string | null
}) {
  if (loading) return <ItemGridSkeleton />

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/30 px-6 py-16 text-center">
        <AlertCircle className="size-8 text-destructive" />
        <div>
          <p className="font-semibold">Could not load listings</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/30 px-6 py-16 text-center">
        <PackageOpen className="size-10 text-muted-foreground" />
        <div>
          <p className="font-semibold">No listings found</p>
          <p className="text-sm text-muted-foreground">
            Try a different search or be the first to post in this category.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {listings.map((listing) => (
        <ItemCard key={listing.id} listing={listing} />
      ))}
    </div>
  )
}
