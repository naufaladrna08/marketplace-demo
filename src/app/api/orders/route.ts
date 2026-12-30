import { getSupabaseServer } from "@/lib/supabase-server"

export async function GET(request: Request) {
  const supabase = getSupabaseServer()
  if (!supabase) {
    return Response.json({ error: "Supabase is not configured." }, { status: 503 })
  }

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get("session_id")?.trim()
  if (!sessionId) {
    return Response.json(
      { error: "session_id query parameter is required." },
      { status: 400 },
    )
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("stripe_checkout_session_id", sessionId)
    .maybeSingle()

  if (error) {
    console.error("GET /api/orders failed:", error.message)
    return Response.json({ error: error.message }, { status: 500 })
  }

  if (!data) {
    return Response.json({ error: "Order not found." }, { status: 404 })
  }

  return Response.json(data)
}
