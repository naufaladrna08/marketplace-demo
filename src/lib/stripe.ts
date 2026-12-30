import Stripe from "stripe"

let stripeClient: Stripe | null = null

export const PLATFORM_FEE_PERCENT = 10

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim()
  if (!secretKey) return null
  if (!stripeClient) {
    stripeClient = new Stripe(secretKey)
  }
  return stripeClient
}

export function getAppUrl(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim()
  if (configured) return configured.replace(/\/$/, "")

  const url = new URL(request.url)
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim()
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
  const host = forwardedHost || request.headers.get("host") || url.host
  const protocol = forwardedProto || url.protocol.replace(":", "")
  return `${protocol}://${host}`
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function cleanStripeErrorMessage(error: unknown, fallback: string) {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : fallback
  const cleaned = raw.replace(/\[req_[A-Za-z0-9]+\]\s*/gi, "").trim()
  return cleaned || fallback
}
