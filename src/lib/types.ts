export type Listing = {
  id: string
  title: string
  description: string | null
  price: number
  category: string
  seller_email: string
  image_url: string | null
  location: string
  sold?: boolean
  sold_at?: string | null
  created_at: string
  updated_at: string
}

export type SellerStatus = {
  email: string
  onboarded: boolean
  stripe_account_id: string | null
  charges_enabled: boolean
  details_submitted: boolean
}

export type Order = {
  id: string
  listing_id: string | null
  seller_email: string
  buyer_email: string | null
  stripe_account_id: string
  stripe_checkout_session_id: string
  stripe_payment_intent_id: string | null
  amount_total: number
  platform_fee: number
  currency: string
  status: string
  created_at: string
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
