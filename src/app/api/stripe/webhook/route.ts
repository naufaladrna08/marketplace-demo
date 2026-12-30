import type Stripe from "stripe"
import { getSupabaseServer } from "@/lib/supabase-server"
import { getStripe } from "@/lib/stripe"

export async function POST(request: Request) {
  const stripe = getStripe()
  if (!stripe) {
    return Response.json(
      { error: "Stripe is not configured." },
      { status: 503 },
    )
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!webhookSecret) {
    return Response.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured." },
      { status: 503 },
    )
  }

  const signature = request.headers.get("stripe-signature")
  if (!signature) {
    return Response.json({ error: "Missing stripe-signature header." }, { status: 400 })
  }

  const payload = await request.text()
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret)
  } catch (error) {
    console.error("Webhook signature verification failed:", error)
    return Response.json({ error: "Invalid webhook signature." }, { status: 400 })
  }

  const supabase = getSupabaseServer()
  if (!supabase) {
    return Response.json({ error: "Supabase is not configured." }, { status: 503 })
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session
      if (session.payment_status !== "paid") {
        return Response.json({ received: true, skipped: "unpaid" })
      }

      const listingId = session.metadata?.listing_id
      const sellerEmail = session.metadata?.seller_email?.toLowerCase()
      const platformFee = Number(session.metadata?.platform_fee ?? 0)

      if (!listingId || !sellerEmail) {
        console.error("Checkout session missing marketplace metadata:", session.id)
        return Response.json({ received: true, skipped: "missing metadata" })
      }

      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id ?? null

      const { error: orderError } = await supabase.from("orders").insert({
        listing_id: listingId,
        seller_email: sellerEmail,
        buyer_email:
          session.customer_details?.email ?? session.customer_email ?? null,
        stripe_account_id: event.account ?? "",
        stripe_checkout_session_id: session.id,
        stripe_payment_intent_id: paymentIntentId,
        amount_total: session.amount_total ?? 0,
        platform_fee: Number.isFinite(platformFee) ? platformFee : 0,
        currency: session.currency ?? "usd",
        status: "paid",
      })

      if (orderError && orderError.code !== "23505") {
        console.error("Order insert failed:", orderError.message)
        return Response.json({ error: orderError.message }, { status: 500 })
      }

      const { error: listingUpdateError } = await supabase
        .from("listings")
        .update({ sold: true, sold_at: new Date().toISOString() })
        .eq("id", listingId)

      if (listingUpdateError) {
        console.error("Mark listing sold failed:", listingUpdateError.message)
        return Response.json({ error: listingUpdateError.message }, { status: 500 })
      }
    }

    if (event.type === "account.updated") {
      const account = event.data.object as Stripe.Account
      const chargesEnabled = Boolean(account.charges_enabled)
      const detailsSubmitted = Boolean(account.details_submitted)

      const { error } = await supabase
        .from("seller_accounts")
        .update({
          charges_enabled: chargesEnabled,
          details_submitted: detailsSubmitted,
          onboarding_complete: chargesEnabled && detailsSubmitted,
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_account_id", account.id)

      if (error) {
        console.error("Seller account update failed:", error.message)
        return Response.json({ error: error.message }, { status: 500 })
      }
    }

    return Response.json({ received: true })
  } catch (error) {
    console.error("Webhook handling failed:", error)
    return Response.json({ error: "Webhook handling failed." }, { status: 500 })
  }
}
