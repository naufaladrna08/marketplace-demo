import { getSellerStatus } from "@/lib/seller-server"
import { isValidEmail } from "@/lib/validation"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const email = searchParams.get("email")?.trim().toLowerCase() ?? ""

  if (!isValidEmail(email)) {
    return Response.json(
      { error: "A valid email query parameter is required." },
      { status: 400 },
    )
  }

  const status = await getSellerStatus(email)
  return Response.json(status)
}
