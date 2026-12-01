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
  const [profile, setProfile] = useState<any>(null)
  const [credits, setCredits] = useState(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
      setUser(session.user)

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      if (data) {
        setProfile(data)
        setCredits(data.credits || 0)
      }

      await giveDailyCredits(session.user.id)
      setLoading(false)
    }

    async function giveDailyCredits(userId: string) {
      const today = new Date().toISOString().split('T')[0]
      const lastClaim = localStorage.getItem('lastCreditClaim')
      if (lastClaim === today) return

      const { data } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', userId)
        .single()

      const newCredits = (data?.credits || 0) + 50
      await supabase.from('profiles').update({ credits: newCredits }).eq('id', userId)
      localStorage.setItem('lastCreditClaim', today)
      setCredits(newCredits)
    }

    load()
  }, [router])

  if (loading) return <div style={{ color: '#F2EDF5', padding: '2rem' }}>Loading...</div>

  return (
    <div style={{ minHeight: '100vh', color: '#F2EDF5', padding: '1rem' }}>
      {/* Back button */}
      <button
        onClick={() => router.back()}
        style={{
          background: 'transparent',
          color: '#A855F7',
          border: '1px solid #4B176D',
          padding: '0.5rem 1rem',
          borderRadius: '8px',
          marginBottom: '1rem',
          cursor: 'pointer'
        }}
      >
        ← Back
      </button>

      <h1 style={{ color: '#A855F7', marginBottom: '0.5rem' }}>Profile</h1>

      {/* Credits */}
      <div style={{
        background: '#151219',
        border: '1px solid #4B176D',
        borderRadius: '12px',
        padding: '1rem',
        marginBottom: '1.5rem',
        display: 'inline-block'
      }}>
        <p style={{ margin: 0, fontSize: '1.1rem' }}>
          Credits: <strong style={{ color: '#9E092B' }}>{credits}</strong>
        </p>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#BFC0CC' }}>
          +50 free credits every day you log in
        </p>
      </div>

      {/* Profile info (keeps your original editable style) */}
      <div style={{ marginTop: '1rem' }}>
        <p><strong>Email:</strong> {user?.email}</p>
        {profile?.username && <p><strong>Username:</strong> {profile.username}</p>}
        {profile?.bio && <p><strong>Bio:</strong> {profile.bio}</p>}
        {profile?.avatar_url && (
          <img
            src={profile.avatar_url}
            alt="Profile"
            style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', marginTop: '1rem' }}
          />
        )}
      </div>

      {/* Placeholder for stories / edit buttons – keep whatever you already had here */}
      <div style={{ marginTop: '2rem' }}>
        <button
          onClick={() => router.push('/edit-profile')}
          style={{
            background: '#9E092B',
            color: '#fff',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Edit Profile
        </button>
      </div>
    </div>
  )
}
