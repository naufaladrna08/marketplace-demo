export type Category = {
  slug: string
  name: string
  icon: string
}

export const CATEGORIES: Category[] = [
  { slug: "electronics", name: "Electronics", icon: "laptop" },
  { slug: "furniture", name: "Furniture", icon: "sofa" },
  { slug: "clothing", name: "Clothing", icon: "shirt" },
  { slug: "vehicles", name: "Vehicles", icon: "car" },
  { slug: "books", name: "Books", icon: "book" },
  { slug: "sports", name: "Sports & Outdoors", icon: "dumbbell" },
  { slug: "toys", name: "Toys & Games", icon: "gamepad" },
  { slug: "home", name: "Home & Garden", icon: "home" },
  { slug: "other", name: "Other", icon: "shapes" },
]

export const DEFAULT_LOCATION = "Palo Alto, CA"

export function getCategoryName(slug: string) {
  return CATEGORIES.find((category) => category.slug === slug)?.name ?? slug
}

export function isValidCategory(slug: string) {
  return CATEGORIES.some((category) => category.slug === slug)
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price)
}

export function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}
