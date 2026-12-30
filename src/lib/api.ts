import { supabaseConfigured } from "@/lib/supabase"
import {
  localCreateListing,
  localCreateMessage,
  localGetListing,
  localGetListings,
  localGetMessages,
} from "@/lib/local-store"
import type {
  Listing,
  ListingFilters,
  ListingInput,
  Message,
  MessageInput,
  Order,
  SellerStatus,
} from "@/lib/types"

class ApiError extends Error {}

async function parseError(response: Response, fallback: string) {
  try {
    const data = (await response.json()) as { error?: string }
    const message = data.error?.replace(/\[req_[A-Za-z0-9]+\]\s*/gi, "").trim()
    return message || fallback
  } catch {
    return fallback
  }
}

function shouldFallback(response: Response) {
  return (
    response.status >= 500 ||
    response.status === 401 ||
    response.status === 403 ||
    response.status === 503
  )
}

export async function fetchListings(filters: ListingFilters = {}): Promise<Listing[]> {
  if (supabaseConfigured) {
    try {
      const params = new URLSearchParams()
      if (filters.q?.trim()) params.set("q", filters.q.trim())
      if (filters.category) params.set("category", filters.category)
      const query = params.toString()
      const response = await fetch(`/api/listings${query ? `?${query}` : ""}`, {
        cache: "no-store",
      })
      if (response.ok) {
        return (await response.json()) as Listing[]
      }
      if (!shouldFallback(response)) {
        throw new ApiError(await parseError(response, "Failed to load listings."))
      }
    } catch (error) {
      if (error instanceof ApiError) throw error
      console.warn("Falling back to local listings:", error)
    }
  }

  return localGetListings(filters)
}

export async function fetchListing(id: string): Promise<Listing | null> {
  if (supabaseConfigured) {
    try {
      const response = await fetch(`/api/listings/${encodeURIComponent(id)}`, {
        cache: "no-store",
      })
      if (response.ok) {
        return (await response.json()) as Listing
      }
      if (response.status === 404) {
        return (await localGetListing(id)) ?? null
      }
      if (!shouldFallback(response)) {
        throw new ApiError(await parseError(response, "Failed to load listing."))
      }
    } catch (error) {
      if (error instanceof ApiError) throw error
      console.warn("Falling back to local listing:", error)
    }
  }

  return localGetListing(id)
}

export async function createListing(input: ListingInput): Promise<Listing> {
  if (supabaseConfigured) {
    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      if (response.ok) {
        return (await response.json()) as Listing
      }
      if (!shouldFallback(response)) {
        throw new ApiError(await parseError(response, "Failed to create listing."))
      }
    } catch (error) {
      if (error instanceof ApiError) throw error
      console.warn("Falling back to local listing creation:", error)
    }
  }

  return localCreateListing(input)
}

export async function uploadListingImage(file: File): Promise<string> {
  if (supabaseConfigured) {
    try {
      const formData = new FormData()
      formData.append("file", file)
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      if (response.ok) {
        const data = (await response.json()) as { url: string }
        if (data.url) return data.url
      }
    } catch (error) {
      console.warn("Falling back to embedded image:", error)
    }
  }

  return fileToDataUrl(file)
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error("Could not read the selected image."))
    reader.readAsDataURL(file)
  })
}

export async function fetchMessages(listingId: string): Promise<Message[]> {
  if (supabaseConfigured) {
    try {
      const response = await fetch(
        `/api/messages?listing_id=${encodeURIComponent(listingId)}`,
        { cache: "no-store" },
      )
      if (response.ok) {
        return (await response.json()) as Message[]
      }
      if (!shouldFallback(response)) {
        throw new ApiError(await parseError(response, "Failed to load messages."))
      }
    } catch (error) {
      if (error instanceof ApiError) throw error
      console.warn("Falling back to local messages:", error)
    }
  }

  return localGetMessages(listingId)
}

export async function sendMessage(input: MessageInput): Promise<Message> {
  if (supabaseConfigured) {
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      if (response.ok) {
        return (await response.json()) as Message
      }
      if (!shouldFallback(response)) {
        throw new ApiError(await parseError(response, "Failed to send message."))
      }
    } catch (error) {
      if (error instanceof ApiError) throw error
      console.warn("Falling back to local message:", error)
    }
  }

  return localCreateMessage(input)
}

export async function fetchSellerStatus(email: string): Promise<SellerStatus> {
  const empty: SellerStatus = {
    email: email.trim().toLowerCase(),
    onboarded: false,
    stripe_account_id: null,
    charges_enabled: false,
    details_submitted: false,
  }

  if (!supabaseConfigured) return empty

  try {
    const response = await fetch(
      `/api/stripe/status?email=${encodeURIComponent(email)}`,
      { cache: "no-store" },
    )
    if (response.ok) {
      return (await response.json()) as SellerStatus
    }
  } catch (error) {
    console.error("Could not load seller status:", error)
  }

  return empty
}

export async function createCheckoutSession(listingId: string) {
  const response = await fetch("/api/stripe/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ listing_id: listingId }),
  })

  if (!response.ok) {
    throw new ApiError(await parseError(response, "Could not start checkout."))
  }

  return (await response.json()) as { url: string; session_id: string }
}

export async function fetchOrder(sessionId: string): Promise<Order | null> {
  if (!supabaseConfigured) return null
  try {
    const response = await fetch(
      `/api/orders?session_id=${encodeURIComponent(sessionId)}`,
      { cache: "no-store" },
    )
    if (response.ok) return (await response.json()) as Order
  } catch (error) {
    console.error("Could not load order:", error)
  }
  return null
}

export { supabaseConfigured }
