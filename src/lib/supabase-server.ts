import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const publicKey = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
)?.trim()
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()

export const supabaseServerConfigured = Boolean(supabaseUrl && (serviceKey || publicKey))

let adminClient: SupabaseClient | null = null

/**
 * Server-only Supabase client. Prefers the service role key when available,
 * otherwise falls back to the public key (requires the RLS policies in migration.sql).
 */
export function getSupabaseServer() {
  if (!supabaseUrl) return null
  const key = serviceKey || publicKey
  if (!key) return null
  if (!adminClient) {
    adminClient = createClient(supabaseUrl, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return adminClient
}
