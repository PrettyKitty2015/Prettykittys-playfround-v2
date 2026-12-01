import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: Request) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const userId = session.client_reference_id
    if (!userId) return NextResponse.json({ received: true })

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const priceId = session.line_items?.data?.[0]?.price?.id

    if (priceId === 'price_1UhupFEBwJQ9Nuhug9S4Agm3') {
      await supabase.rpc('add_credits', { user_id: userId, amount: 500 })
    } else if (priceId === 'price_1UhupsEBwJQ9NuhuOsyCGeDi') {
      await supabase.rpc('add_credits', { user_id: userId, amount: 1200 })
    } else if (priceId === 'price_1Uhv0nEBwJQ9Nuhu9oHk34K6') {
      await supabase.rpc('add_credits', { user_id: userId, amount: 2000 })
    } else if (priceId === 'price_1Uhv3rEBwJQ9NuhuyUndTcsp') {
      await supabase.rpc('add_credits', { user_id: userId, amount: 3000 })
    } else if (priceId === 'price_1Uhv4cEBwJQ9Nuhu8rSrdMdc') {
      await supabase.from('profiles').update({ membership: 'plus' }).eq('id', userId)
    } else if (priceId === 'price_1Uhv57EBwJQ9NuhuEZCEZG4b') {
      await supabase.from('profiles').update({ membership: 'unlimited' }).eq('id', userId)
    }
  }

  return NextResponse.json({ received: true })
}
