import { getSupabase } from "@/lib/supabase"
import type { ListingInput } from "@/lib/types"
import {
  normalizeListingInput,
  validateListingInput,
} from "@/lib/validation"

export async function GET(request: Request) {
  const supabase = getSupabase()
  if (!supabase) {
    return Response.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    )
  }

  const { searchParams } = new URL(request.url)
  const q = searchParams.get("q")?.trim()
  const category = searchParams.get("category")?.trim()

  let query = supabase
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false })

  if (category) {
    query = query.eq("category", category)
  }

  if (q) {
    const safeQuery = q.replace(/[,()%]/g, " ").trim()
    if (safeQuery) {
      query = query.or(
        `title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`,
      )
    }
  }

  const { data, error } = await query

  if (error) {
    console.error("GET /api/listings failed:", error.message)
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json(data ?? [])
}

export async function POST(request: Request) {
  const supabase = getSupabase()
  if (!supabase) {
    return Response.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    )
  }

  let body: Partial<ListingInput>
  try {
    body = (await request.json()) as Partial<ListingInput>
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const errors = validateListingInput(body)
  if (Object.keys(errors).length > 0) {
    return Response.json({ error: Object.values(errors)[0], errors }, { status: 400 })
  }

  const listing = normalizeListingInput(body as ListingInput)
  const { data, error } = await supabase
    .from("listings")
    .insert(listing)
    .select()
    .single()

  if (error) {
    console.error("POST /api/listings failed:", error.message)
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json(data, { status: 201 })
}
