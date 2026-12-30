import { getSupabase, STORAGE_BUCKET } from "@/lib/supabase"

const MAX_FILE_SIZE = 5 * 1024 * 1024

export async function POST(request: Request) {
  const supabase = getSupabase()
  if (!supabase) {
    return Response.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return Response.json({ error: "Invalid form data." }, { status: 400 })
  }

  const file = formData.get("file")
  if (!(file instanceof File)) {
    return Response.json({ error: "No image file provided." }, { status: 400 })
  }

  if (!file.type.startsWith("image/")) {
    return Response.json(
      { error: "Only image files are allowed." },
      { status: 400 },
    )
  }

  if (file.size > MAX_FILE_SIZE) {
    return Response.json(
      { error: "Image must be 5 MB or smaller." },
      { status: 400 },
    )
  }

  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg"
  const path = `${crypto.randomUUID()}.${extension}`
  const bytes = await file.arrayBuffer()

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    console.error("POST /api/upload failed:", error.message)
    return Response.json({ error: error.message }, { status: 500 })
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
  return Response.json({ url: data.publicUrl }, { status: 201 })
}
