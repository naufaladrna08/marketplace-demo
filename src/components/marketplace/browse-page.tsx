"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { X } from "lucide-react"
import { fetchListings } from "@/lib/api"
import type { Listing } from "@/lib/types"
import { ItemGrid } from "@/components/marketplace/item-grid"

export function BrowsePage({
  title,
  subtitle,
  category,
}: {
  title: string
  subtitle?: string
  category?: string
}) {
  const searchParams = useSearchParams()
  const query = searchParams.get("q")?.trim() ?? ""
  const requestKey = `${query}::${category ?? ""}`
  const [result, setResult] = useState<{
    key: string
    listings: Listing[]
    error: string | null
  }>({ key: "", listings: [], error: null })

  useEffect(() => {
    let active = true

    fetchListings({ q: query || undefined, category })
      .then((listings) => {
        if (active) setResult({ key: requestKey, listings, error: null })
      })
      .catch((err: unknown) => {
        if (active) {
          setResult({
            key: requestKey,
            listings: [],
            error: err instanceof Error ? err.message : "Something went wrong.",
          })
        }
      })

    return () => {
      active = false
    }
  }, [query, category, requestKey])

  const loading = result.key !== requestKey
  const listings = loading ? [] : result.listings
  const error = loading ? null : result.error

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {query ? `Results for “${query}”` : title}
        </h1>
        {subtitle ? (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
        {query ? (
          <div className="mt-1">
            <Link
              href={category ? `/category/${category}` : "/"}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              <X className="size-3.5" />
              Clear search
            </Link>
          </div>
        ) : null}
      </div>

      {!loading && !error && listings.length > 0 ? (
        <p className="-mt-4 text-sm text-muted-foreground">
          {listings.length} {listings.length === 1 ? "listing" : "listings"}
        </p>
      ) : null}

      <ItemGrid listings={listings} loading={loading} error={error} />
    </div>
  )
}
