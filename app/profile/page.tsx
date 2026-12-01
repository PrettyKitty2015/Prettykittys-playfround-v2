'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Profile() {
  const [user, setUser] = useState<any>(null)
  const [credits, setCredits] = useState(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
      setUser(session.user)

      // Load current credits
      const { data } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', session.user.id)
        .single()

      if (data) setCredits(data.credits || 0)

      // Give daily credits if they haven't claimed today
      await giveDailyCredits(session.user.id)

      setLoading(false)
    }

    async function giveDailyCredits(userId: string) {
      const today = new Date().toISOString().split('T')[0]
      const lastClaim = localStorage.getItem('lastCreditClaim')

      if (lastClaim !== today) {
        const { data } = await supabase
          .from('profiles')
          .select('credits')
          .eq('id', userId)
          .single()

        const current = data?.credits || 0
        const newCredits = current + 50

        await supabase
          .from('profiles')
          .update({ credits: newCredits })
          .eq('id', userId)

        localStorage.setItem('lastCreditClaim', today)
        setCredits(newCredits)
      }
    }

    loadProfile()
  }, [router])

  if (loading) return <div style={{ color: '#F2EDF5', padding: '2rem' }}>Loading...</div>

  return (
    <div style={{ padding: '1.5rem', color: '#F2EDF5' }}>
      <h1 style={{ color: '#A855F7' }}>Profile</h1>
      <p>Email: {user?.email}</p>
      <p style={{ fontSize: '1.2rem', marginTop: '1rem' }}>
        Credits: <strong style={{ color: '#9E092B' }}>{credits}</strong>
      </p>
      <p style={{ fontSize: '0.9rem', color: '#BFC0CC' }}>
        You receive 50 free credits every day you log in.
      </p>
    </div>
  )
}
