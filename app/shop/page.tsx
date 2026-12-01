'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const products = [
  { name: '500 Credits', price: '$4.99', priceId: 'price_1UhupFEBwJQ9Nuhug9S4Agm3', type: 'credits' },
  { name: '1200 Credits', price: '$9.99', priceId: 'price_1UhupsEBwJQ9NuhuOsyCGeDi', type: 'credits' },
  { name: '2000 Credits', price: '$19.99', priceId: 'price_1Uhv0nEBwJQ9Nuhu9oHk34K6', type: 'credits' },
  { name: '3000 Credits', price: '$24.99', priceId: 'price_1Uhv3rEBwJQ9NuhuyUndTcsp', type: 'credits' },
  { name: 'NightBite Plus', price: '$9.99/month', priceId: 'price_1Uhv4cEBwJQ9Nuhu8rSrdMdc', type: 'subscription', desc: '200 daily credits' },
  { name: 'NightBite Unlimited', price: '$20/month', priceId: 'price_1Uhv57EBwJQ9NuhuEZCEZG4b', type: 'subscription', desc: 'Unlimited everything' },
]

export default function Shop() {
  const [loading, setLoading] = useState('')
  const router = useRouter()

  async function buy(priceId: string) {
    setLoading(priceId)
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceId })
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    else alert(data.error || 'Something went wrong')
    setLoading('')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#09090D', color: '#F2EDF5', padding: '1.5rem' }}>
      <button onClick={() => router.back()} style={{ background: 'transparent', color: '#A855F7', border: '1px solid #4B176D', padding: '0.5rem 1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
        ← Back
      </button>
      <h1 style={{ color: '#A855F7', marginBottom: '1.5rem' }}>Shop</h1>

      <h2 style={{ color: '#9E092B', marginBottom: '1rem' }}>Credit Packs</h2>
      <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
        {products.filter(p => p.type === 'credits').map(p => (
          <div key={p.priceId} style={{ background: '#151219', border: '1px solid #333', borderRadius: '12px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{p.name}</strong>
              <div style={{ color: '#BFC0CC' }}>{p.price}</div>
            </div>
            <button onClick={() => buy(p.priceId)} disabled={!!loading}
              style={{ background: '#9E092B', color: '#fff', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer' }}>
              {loading === p.priceId ? 'Loading...' : 'Buy'}
            </button>
          </div>
        ))}
      </div>

      <h2 style={{ color: '#9E092B', marginBottom: '1rem' }}>Memberships</h2>
      <div style={{ display: 'grid', gap: '1rem' }}>
        {products.filter(p => p.type === 'subscription').map(p => (
          <div key={p.priceId} style={{ background: '#151219', border: '1px solid #4B176D', borderRadius: '12px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{p.name}</strong>
              <div style={{ color: '#BFC0CC' }}>{p.price}</div>
              <div style={{ fontSize: '0.85rem', color: '#A855F7' }}>{p.desc}</div>
            </div>
            <button onClick={() => buy(p.priceId)} disabled={!!loading}
              style={{ background: '#A855F7', color: '#fff', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer' }}>
              {loading === p.priceId ? 'Loading...' : 'Subscribe'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
