import { getSupabaseServer } from "@/lib/supabase-server"
import { getSellerStatus } from "@/lib/seller-server"
import {
  cleanStripeErrorMessage,
  getAppUrl,
  getStripe,
  PLATFORM_FEE_PERCENT,
} from "@/lib/stripe"
import type { Listing } from "@/lib/types"

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(request: Request) {
  const stripe = getStripe()
  if (!stripe) {
    return Response.json(
      { error: "Stripe is not configured. Add STRIPE_SECRET_KEY." },
      { status: 503 },
    )
  }

  const supabase = getSupabaseServer()
  if (!supabase) {
    return Response.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    )
  }

  let body: { listing_id?: string }
  try {
    body = (await request.json()) as { listing_id?: string }
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const listingId = body.listing_id?.trim() ?? ""
  if (!UUID_PATTERN.test(listingId)) {
    return Response.json({ error: "Invalid listing." }, { status: 400 })
  }

  const { data: listingData, error: listingError } = await supabase
    .from("listings")
    .select("*")
    .eq("id", listingId)
    .maybeSingle()

  if (listingError) {
    console.error("Checkout listing lookup failed:", listingError.message)
    return Response.json({ error: listingError.message }, { status: 500 })
  }
  if (!listingData) {
    return Response.json({ error: "Listing not found." }, { status: 404 })
  }

  const listing = listingData as Listing
  if (listing.sold) {
    return Response.json(
      { error: "This listing has already been sold." },
      { status: 409 },
    )
  }

  const amount = Math.round(Number(listing.price) * 100)
  if (!Number.isFinite(amount) || amount <= 0) {
    return Response.json(
      { error: "This listing has an invalid price." },
      { status: 400 },
    )
  }
  if (amount < 50) {
    return Response.json(
      {
        error:
          "This listing must be at least $0.50 to purchase (Stripe's minimum charge).",
      },
      { status: 400 },
    )
  }

  const sellerStatus = await getSellerStatus(listing.seller_email)
  if (!sellerStatus.onboarded || !sellerStatus.stripe_account_id) {
    return Response.json(
      { error: "This seller has not completed Stripe onboarding yet." },
      { status: 400 },
    )
  }

  const platformFee = Math.round((amount * PLATFORM_FEE_PERCENT) / 100)
  const appUrl = getAppUrl(request)
  const images =
    listing.image_url && /^https:\/\//i.test(listing.image_url)
      ? [listing.image_url]
      : undefined

  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: listing.title,
                description: listing.description?.slice(0, 500) || undefined,
                images,
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        payment_intent_data: {
          application_fee_amount: platformFee,
          metadata: {
            listing_id: listing.id,
            seller_email: listing.seller_email,
          },
        },
        metadata: {
          listing_id: listing.id,
          seller_email: listing.seller_email,
          platform_fee: String(platformFee),
        },
        success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&listing_id=${listing.id}`,
        cancel_url: `${appUrl}/item/${listing.id}?checkout=cancel`,
      },
      { stripeAccount: sellerStatus.stripe_account_id },
    )

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.")
    }

    return Response.json({ url: session.url, session_id: session.id })
  } catch (error) {
    console.error("POST /api/stripe/checkout failed:", error)
    const message = cleanStripeErrorMessage(error, "Could not start checkout.")
    return Response.json({ error: message }, { status: 500 })
  }
}
