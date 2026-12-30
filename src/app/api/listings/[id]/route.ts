import { getSupabase } from "@/lib/supabase"

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const supabase = getSupabase()
  if (!supabase) {
    return Response.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    )
  }

  const { id } = await params
  if (!UUID_PATTERN.test(id)) {
    return Response.json({ error: "Listing not found." }, { status: 404 })
  }

  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("id", id)
    .maybeSingle()

  if (error) {
    console.error("GET /api/listings/[id] failed:", error.message)
    return Response.json({ error: error.message }, { status: 500 })
  }

  if (!data) {
    return Response.json({ error: "Listing not found." }, { status: 404 })
  }

  return Response.json(data)
}
