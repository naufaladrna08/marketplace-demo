import { getSupabase } from "@/lib/supabase"
import type { MessageInput } from "@/lib/types"
import { validateMessageInput } from "@/lib/validation"

export async function GET(request: Request) {
  const supabase = getSupabase()
  if (!supabase) {
    return Response.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    )
  }

  const { searchParams } = new URL(request.url)
  const listingId = searchParams.get("listing_id")?.trim()
  if (!listingId) {
    return Response.json(
      { error: "listing_id query parameter is required." },
      { status: 400 },
    )
  }

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("listing_id", listingId)
    .order("created_at", { ascending: true })

  if (error) {
    console.error("GET /api/messages failed:", error.message)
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

  let body: Partial<MessageInput>
  try {
    body = (await request.json()) as Partial<MessageInput>
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const errors = validateMessageInput(body)
  if (Object.keys(errors).length > 0) {
    return Response.json({ error: Object.values(errors)[0], errors }, { status: 400 })
  }

  let sellerEmail = body.seller_email?.trim().toLowerCase()
  if (!sellerEmail) {
    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .select("seller_email")
      .eq("id", body.listing_id)
      .maybeSingle()

    if (listingError) {
      console.error("POST /api/messages listing lookup failed:", listingError.message)
      return Response.json({ error: listingError.message }, { status: 500 })
    }
    if (!listing) {
      return Response.json({ error: "Listing not found." }, { status: 404 })
    }
    sellerEmail = listing.seller_email
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({
      listing_id: body.listing_id,
      buyer_email: body.buyer_email!.trim().toLowerCase(),
      seller_email: sellerEmail,
      message: body.message!.trim(),
    })
    .select()
    .single()

  if (error) {
    console.error("POST /api/messages failed:", error.message)
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json(data, { status: 201 })
}
