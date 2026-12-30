import type Stripe from "stripe"
import { getSupabaseServer } from "@/lib/supabase-server"
import { getStripe, normalizeEmail } from "@/lib/stripe"
import type { SellerStatus } from "@/lib/types"

export type SellerAccountRow = {
  email: string
  stripe_account_id: string
  charges_enabled: boolean
  details_submitted: boolean
  onboarding_complete: boolean
  created_at: string
  updated_at: string
}

export async function getSellerAccount(email: string) {
  const supabase = getSupabaseServer()
  if (!supabase) {
    throw new Error("Supabase is not configured.")
  }

  const { data, error } = await supabase
    .from("seller_accounts")
    .select("*")
    .eq("email", normalizeEmail(email))
    .maybeSingle()

  if (error) throw error
  return (data as SellerAccountRow | null) ?? null
}

export async function syncSellerAccount(
  account: Pick<Stripe.Account, "id" | "charges_enabled" | "details_submitted">,
) {
  const supabase = getSupabaseServer()
  if (!supabase) return null

  const chargesEnabled = Boolean(account.charges_enabled)
  const detailsSubmitted = Boolean(account.details_submitted)
  const onboarded = chargesEnabled && detailsSubmitted

  const { data, error } = await supabase
    .from("seller_accounts")
    .update({
      charges_enabled: chargesEnabled,
      details_submitted: detailsSubmitted,
      onboarding_complete: onboarded,
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_account_id", account.id)
    .select("*")
    .maybeSingle()

  if (error) throw error
  return (data as SellerAccountRow | null) ?? null
}

export async function getSellerStatus(email: string): Promise<SellerStatus> {
  const normalized = normalizeEmail(email)
  let row: SellerAccountRow | null = null
  try {
    row = await getSellerAccount(normalized)
  } catch (error) {
    console.error("Seller account lookup failed:", error)
    return {
      email: normalized,
      onboarded: false,
      stripe_account_id: null,
      charges_enabled: false,
      details_submitted: false,
    }
  }

  if (!row) {
    return {
      email: normalized,
      onboarded: false,
      stripe_account_id: null,
      charges_enabled: false,
      details_submitted: false,
    }
  }

  const stripe = getStripe()
  if (stripe) {
    try {
      const account = await stripe.accounts.retrieve(row.stripe_account_id)
      const updated = await syncSellerAccount(account)
      if (updated) row = updated
    } catch (error) {
      console.error("Stripe account refresh failed:", error)
    }
  }

  return {
    email: row.email,
    onboarded: Boolean(row.onboarding_complete && row.charges_enabled),
    stripe_account_id: row.stripe_account_id,
    charges_enabled: Boolean(row.charges_enabled),
    details_submitted: Boolean(row.details_submitted),
  }
}
