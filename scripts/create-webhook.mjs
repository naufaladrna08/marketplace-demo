import Stripe from "stripe"

const secretKey = process.env.STRIPE_SECRET_KEY
if (!secretKey) {
  throw new Error("Set STRIPE_SECRET_KEY (for example via --env-file=.env.local).")
}

const url =
  process.argv[2] ||
  process.env.WEBHOOK_URL ||
  (process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/api/stripe/webhook`
    : "")

if (!url) {
  throw new Error(
    "Pass your deployed webhook URL, set WEBHOOK_URL, or set NEXT_PUBLIC_APP_URL.",
  )
}

const stripe = new Stripe(secretKey)

const endpoint = await stripe.webhookEndpoints.create({
  url,
  connect: true,
  enabled_events: ["checkout.session.completed", "account.updated"],
})

console.log("Webhook endpoint:", endpoint.url)
console.log("Signing secret:", endpoint.secret)
