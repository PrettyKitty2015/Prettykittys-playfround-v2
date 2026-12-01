import { NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: Request) {
  try {
    const { priceId } = await req.json()
    if (!priceId) return NextResponse.json({ error: 'No priceId' }, { status: 400 })

    const isSubscription = priceId === 'price_1Uhv4cEBwJQ9Nuhu8rSrdMdc' || priceId === 'price_1Uhv57EBwJQ9NuhuEZCEZG4b'

    const session = await stripe.checkout.sessions.create({
      mode: isSubscription ? 'subscription' : 'payment',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/profile?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/shop`,
      managed_payments: { enabled: false }
    })

    return NextResponse.json({ url: session.url })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
