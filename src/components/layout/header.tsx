"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, Search, Store } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export function Header() {
  const router = useRouter()
  const [query, setQuery] = useState("")

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/")
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Store className="size-5" />
          </span>
          <span className="hidden text-lg font-bold tracking-tight sm:inline">
            marketplace
          </span>
        </Link>

        <form onSubmit={handleSearch} className="relative mx-auto w-full max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search Marketplace"
            aria-label="Search Marketplace"
            className="h-11 rounded-full border-transparent bg-muted pl-9 shadow-none focus-visible:bg-background"
          />
        </form>

        <nav className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex"
          >
            Browse
          </Link>
          <Link
            href="/seller/connect"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            Payouts
          </Link>
          <Link
            href="/create"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "rounded-full",
            )}
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Create listing</span>
            <span className="sm:hidden">Sell</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
