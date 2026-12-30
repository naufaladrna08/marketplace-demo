import { DEFAULT_LOCATION, isValidCategory } from "@/lib/constants"
import type { ListingInput, MessageInput } from "@/lib/types"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim())
}

export function validateListingInput(input: Partial<ListingInput>) {
  const errors: Record<string, string> = {}

  if (!input.title || input.title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters."
  } else if (input.title.trim().length > 255) {
    errors.title = "Title must be 255 characters or fewer."
  }

  const price = Number(input.price)
  if (input.price === undefined || Number.isNaN(price) || price <= 0) {
    errors.price = "Enter a price greater than 0."
  } else if (price < 0.5) {
    errors.price = "Price must be at least $0.50 (Stripe minimum)."
  } else if (price > 99999999) {
    errors.price = "Price is too large."
  }

  if (!input.category || !isValidCategory(input.category)) {
    errors.category = "Choose a valid category."
  }

  if (!input.seller_email || !isValidEmail(input.seller_email)) {
    errors.seller_email = "Enter a valid email address."
  }

  if (input.description && input.description.length > 5000) {
    errors.description = "Description must be 5,000 characters or fewer."
  }

  if (input.location && input.location.length > 255) {
    errors.location = "Location must be 255 characters or fewer."
  }

  return errors
}

export function normalizeListingInput(input: ListingInput): ListingInput {
  return {
    title: input.title.trim(),
    description: input.description?.trim() || null,
    price: Number(Number(input.price).toFixed(2)),
    category: input.category.trim(),
    seller_email: input.seller_email.trim().toLowerCase(),
    image_url: input.image_url?.trim() || null,
    location: input.location?.trim() || DEFAULT_LOCATION,
  }
}

export function validateMessageInput(input: Partial<MessageInput>) {
  const errors: Record<string, string> = {}

  if (!input.listing_id) errors.listing_id = "Listing is required."
  if (!input.buyer_email || !isValidEmail(input.buyer_email)) {
    errors.buyer_email = "Enter a valid email address."
  }
  if (!input.message || input.message.trim().length < 1) {
    errors.message = "Write a message first."
  } else if (input.message.length > 2000) {
    errors.message = "Message must be 2,000 characters or fewer."
  }

  return errors
}
