import Link from "next/link"
import { ImageIcon, MapPin } from "lucide-react"
import { formatDate, formatPrice, getCategoryName } from "@/lib/constants"
import type { Listing } from "@/lib/types"

export function ItemCard({ listing }: { listing: Listing }) {
  const price = Number(listing.price)
  return (
    <Link
      href={`/item/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {listing.sold ? (
          <span className="absolute left-2 top-2 z-10 rounded-full bg-black/80 px-2.5 py-1 text-xs font-semibold text-white">
            Sold
          </span>
        ) : null}
        {listing.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.image_url}
            alt={listing.title}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-muted to-secondary text-muted-foreground">
            <ImageIcon className="size-10" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="text-lg font-bold tracking-tight">
          {formatPrice(Number.isFinite(price) ? price : 0)}
        </p>
        <p className="line-clamp-2 text-sm font-medium leading-snug">
          {listing.title}
        </p>
        <p className="mt-auto flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3" />
          <span className="truncate">{listing.location}</span>
        </p>
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">{getCategoryName(listing.category)}</span>
          <span className="shrink-0">{formatDate(listing.created_at)}</span>
        </div>
      </div>
    </Link>
  )
}
