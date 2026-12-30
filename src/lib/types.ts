export type Listing = {
  id: string
  title: string
  description: string | null
  price: number
  category: string
  seller_email: string
  image_url: string | null
  location: string
  created_at: string
  updated_at: string
}

export type Message = {
  id: string
  listing_id: string
  buyer_email: string
  seller_email: string
  message: string
  created_at: string
}

export type ListingInput = {
  title: string
  description?: string | null
  price: number
  category: string
  seller_email: string
  image_url?: string | null
  location?: string
}

export type MessageInput = {
  listing_id: string
  buyer_email: string
  seller_email?: string
  message: string
}

export type ListingFilters = {
  q?: string
  category?: string
}
