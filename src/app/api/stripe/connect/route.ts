import { getSellerAccount, syncSellerAccount } from "@/lib/seller-server"
import { getSupabaseServer } from "@/lib/supabase-server"
import {
  cleanStripeErrorMessage,
  getAppUrl,
  getStripe,
  normalizeEmail,
} from "@/lib/stripe"
import { isValidEmail } from "@/lib/validation"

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

  let body: { email?: string }
  try {
    body = (await request.json()) as { email?: string }
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const email = body.email ? normalizeEmail(body.email) : ""
  if (!isValidEmail(email)) {
    return Response.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    )
  }

  try {
    let account = await getSellerAccount(email)

    if (account) {
      try {
        const stripeAccount = await stripe.accounts.retrieve(
          account.stripe_account_id,
        )
        const updated = await syncSellerAccount(stripeAccount)
        if (updated) account = updated
      } catch (error) {
        console.error("Stripe account refresh failed:", error)
      }

      if (account.onboarding_complete && account.charges_enabled) {
        return Response.json({
          onboarded: true,
          stripe_account_id: account.stripe_account_id,
        })
      }
    } else {
      const stripeAccount = await stripe.accounts.create({
        type: "standard",
        email,
        metadata: { marketplace_seller_email: email },
      })

      const { data, error } = await supabase
        .from("seller_accounts")
        .insert({
          email,
          stripe_account_id: stripeAccount.id,
          charges_enabled: Boolean(stripeAccount.charges_enabled),
          details_submitted: Boolean(stripeAccount.details_submitted),
          onboarding_complete: Boolean(
            stripeAccount.charges_enabled && stripeAccount.details_submitted,
          ),
        })
        .select("*")
        .single()

      if (error) throw error
      account = data
    }

    if (!account) {
      throw new Error("Could not save seller account.")
    }

    const appUrl = getAppUrl(request)
    const encodedEmail = encodeURIComponent(email)
    const accountLink = await stripe.accountLinks.create({
      account: account.stripe_account_id,
      refresh_url: `${appUrl}/seller/connect?refresh=1&email=${encodedEmail}`,
      return_url: `${appUrl}/seller/connect?return=1&email=${encodedEmail}`,
      type: "account_onboarding",
    })

    return Response.json({
      url: accountLink.url,
      stripe_account_id: account.stripe_account_id,
    })
  } catch (error) {
    console.error("POST /api/stripe/connect failed:", error)
    const message = cleanStripeErrorMessage(
      error,
      "Could not start Stripe onboarding.",
    )
    return Response.json({ error: message }, { status: 500 })
  }
}
