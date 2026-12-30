import { DEFAULT_LOCATION } from "@/lib/constants"
import type {
  Listing,
  ListingFilters,
  ListingInput,
  Message,
  MessageInput,
} from "@/lib/types"

const LISTINGS_KEY = "marketplace.listings.v1"
const MESSAGES_KEY = "marketplace.messages.v1"

const seedListings: Listing[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "MacBook Pro 14-inch M3 (16GB / 512GB)",
    description:
      "Lightly used MacBook Pro in excellent condition. Comes with original charger and box. Battery cycle count under 40.",
    price: 1450,
    category: "electronics",
    seller_email: "alex@example.com",
    image_url:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    location: "Palo Alto, CA",
    created_at: "2026-12-28T18:20:00.000Z",
    updated_at: "2026-12-28T18:20:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    title: "Mid-century walnut dining table",
    description:
      "Solid walnut dining table with six matching chairs. Minor surface wear, structurally perfect.",
    price: 620,
    category: "furniture",
    seller_email: "maya@example.com",
    image_url:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80",
    location: "Mountain View, CA",
    created_at: "2026-12-27T15:05:00.000Z",
    updated_at: "2026-12-27T15:05:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    title: "Vintage denim jacket — size M",
    description:
      "Classic 90s denim jacket, washed blue, great condition. Pickup only or local meetup.",
    price: 45,
    category: "clothing",
    seller_email: "jordan@example.com",
    image_url:
      "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=900&q=80",
    location: "San Jose, CA",
    created_at: "2026-12-26T12:30:00.000Z",
    updated_at: "2026-12-26T12:30:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    title: "Trek FX 3 hybrid bike",
    description:
      "Barely ridden hybrid bike. Size medium frame, disc brakes, includes a rear rack and lights.",
    price: 480,
    category: "sports",
    seller_email: "sam@example.com",
    image_url:
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80",
    location: "Sunnyvale, CA",
    created_at: "2026-12-24T09:10:00.000Z",
    updated_at: "2026-12-24T09:10:00.000Z",
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    title: "PlayStation 5 + two controllers",
    description:
      "Disc edition PS5 with two DualSense controllers and three games. Clean, smoke-free home.",
    price: 390,
    category: "electronics",
    seller_email: "taylor@example.com",
    image_url:
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=80",
    location: "Palo Alto, CA",
    created_at: "2026-12-23T20:45:00.000Z",
    updated_at: "2026-12-23T20:45:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    title: "Stack of classic sci-fi paperbacks",
    description:
      "Twelve paperback novels including Dune, Foundation, and Ender's Game. All readable, some shelf wear.",
    price: 24,
    category: "books",
    seller_email: "riley@example.com",
    image_url:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80",
    location: "Redwood City, CA",
    created_at: "2026-12-22T11:15:00.000Z",
    updated_at: "2026-12-22T11:15:00.000Z",
  },
  {
    id: "77777777-7777-4777-8777-777777777777",
    title: "Monstera deliciosa in ceramic pot",
    description:
      "Healthy 3-foot monstera with a trailing vine, planted in a white ceramic pot. Local pickup.",
    price: 35,
    category: "home",
    seller_email: "casey@example.com",
    image_url:
      "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=900&q=80",
    location: "Los Altos, CA",
    created_at: "2026-12-21T16:40:00.000Z",
    updated_at: "2026-12-21T16:40:00.000Z",
  },
  {
    id: "88888888-8888-4888-8888-888888888888",
    title: "Wooden building blocks set",
    description:
      "100-piece natural wood block set with canvas storage bag. Great for toddlers and kids.",
    price: 28,
    category: "toys",
    seller_email: "drew@example.com",
    image_url:
      "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=900&q=80",
    location: "Palo Alto, CA",
    created_at: "2026-12-20T08:00:00.000Z",
    updated_at: "2026-12-20T08:00:00.000Z",
  },
]

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

function readListings(): Listing[] {
  if (!canUseStorage()) return seedListings
  const raw = window.localStorage.getItem(LISTINGS_KEY)
  if (!raw) {
    window.localStorage.setItem(LISTINGS_KEY, JSON.stringify(seedListings))
    return seedListings
  }
  try {
    const parsed = JSON.parse(raw) as Listing[]
    return Array.isArray(parsed) ? parsed : seedListings
  } catch {
    return seedListings
  }
}

function writeListings(listings: Listing[]) {
  if (!canUseStorage()) return
  window.localStorage.setItem(LISTINGS_KEY, JSON.stringify(listings))
}

function readMessages(): Message[] {
  if (!canUseStorage()) return []
  const raw = window.localStorage.getItem(MESSAGES_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as Message[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeMessages(messages: Message[]) {
  if (!canUseStorage()) return
  window.localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages))
}

export async function localGetListings(filters: ListingFilters = {}) {
  const q = filters.q?.trim().toLowerCase()
  let listings = [...readListings()].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )

  if (filters.category) {
    listings = listings.filter((listing) => listing.category === filters.category)
  }

  if (q) {
    listings = listings.filter((listing) => {
      const haystack = `${listing.title} ${listing.description ?? ""} ${listing.location}`.toLowerCase()
      return haystack.includes(q)
    })
  }

  return listings
}

export async function localGetListing(id: string) {
  return readListings().find((listing) => listing.id === id) ?? null
}

export async function localCreateListing(input: ListingInput) {
  const now = new Date().toISOString()
  const listing: Listing = {
    id: crypto.randomUUID(),
    title: input.title,
    description: input.description ?? null,
    price: Number(input.price),
    category: input.category,
    seller_email: input.seller_email,
    image_url: input.image_url ?? null,
    location: input.location?.trim() || DEFAULT_LOCATION,
    sold: false,
    sold_at: null,
    created_at: now,
    updated_at: now,
  }
  const listings = readListings()
  writeListings([listing, ...listings])
  return listing
}

export async function localGetMessages(listingId: string) {
  return readMessages()
    .filter((message) => message.listing_id === listingId)
    .sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    )
}

export async function localCreateMessage(input: MessageInput) {
  const message: Message = {
    id: crypto.randomUUID(),
    listing_id: input.listing_id,
    buyer_email: input.buyer_email,
    seller_email: input.seller_email ?? "",
    message: input.message,
    created_at: new Date().toISOString(),
  }
  writeMessages([...readMessages(), message])
  return message
}
