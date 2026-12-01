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
  const [characters, setCharacters] = useState<any[]>([])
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

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      if (profileData) {
        setProfile(profileData)
        setCredits(profileData.credits || 0)
      }

      const { data: chars } = await supabase
        .from('characters')
        .select('*')
        .eq('creator_id', session.user.id)
        .order('created_at', { ascending: false })

      if (chars) setCharacters(chars)

      await giveDailyCredits(session.user.id, profileData?.membership || 'free')
      setLoading(false)
    }

    async function giveDailyCredits(userId: string, membership: string) {
      const today = new Date().toISOString().split('T')[0]

      const { data } = await supabase
        .from('profiles')
        .select('credits, last_credit_date')
        .eq('id', userId)
        .single()

      if (data?.last_credit_date === today) return

      let amount = 50
      if (membership === 'plus') amount = 200
      if (membership === 'unlimited') amount = 999999

      const newCredits = (data?.credits || 0) + amount
      await supabase
        .from('profiles')
        .update({ credits: newCredits, last_credit_date: today })
        .eq('id', userId)

      setCredits(newCredits)
    }

    load()
  }, [router])

  if (loading) return <div style={{ color: '#F2EDF5', padding: '2rem' }}>Loading...</div>

  const membershipLabel = profile?.membership === 'unlimited' ? 'Unlimited' : profile?.membership === 'plus' ? 'Plus' : 'Free'

  return (
    <div style={{ minHeight: '100vh', color: '#F2EDF5', background: '#09090D' }}>
      <div style={{
        height: '180px',
        background: profile?.banner_url
          ? `url(${profile.banner_url}) center/cover`
          : 'linear-gradient(135deg, #4B176D, #9E092B)',
        position: 'relative'
      }}>
        <button
          onClick={() => router.back()}
          style={{
            position: 'absolute',
            top: '1rem',
            left: '1rem',
            background: 'rgba(0,0,0,0.6)',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          ← Back
        </button>
      </div>

      <div style={{ padding: '0 1rem', marginTop: '-60px', position: 'relative' }}>
        <img
          src={profile?.avatar_url || 'https://via.placeholder.com/120'}
          alt="Profile"
          style={{
            width: 120,
            height: 120,
            borderRadius: '50%',
            objectFit: 'cover',
            border: '4px solid #09090D',
            background: '#151219'
          }}
        />

        <h1 style={{ margin: '0.75rem 0 0.25rem', color: '#A855F7' }}>
          {profile?.username || user?.email}
        </h1>
        {profile?.bio && <p style={{ color: '#BFC0CC', margin: '0.25rem 0 1rem' }}>{profile.bio}</p>}

        <div style={{
          display: 'inline-block',
          background: '#151219',
          border: '1px solid #4B176D',
          borderRadius: '12px',
          padding: '0.75rem 1rem',
          marginBottom: '0.75rem'
        }}>
          <span style={{ color: '#9E092B', fontWeight: 'bold' }}>{credits}</span> Credits
        </div>

        <div style={{
          display: 'inline-block',
          background: '#151219',
          border: '1px solid #9E092B',
          borderRadius: '12px',
          padding: '0.5rem 1rem',
          marginLeft: '0.75rem',
          marginBottom: '1.5rem',
          fontSize: '0.9rem'
        }}>
          {membershipLabel}
        </div>

        <button
          onClick={() => router.push('/edit-profile')}
          style={{
            display: 'block',
            background: '#9E092B',
            color: '#fff',
            border: 'none',
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            cursor: 'pointer',
            marginBottom: '0.75rem'
          }}
        >
          Edit Profile
        </button>

        <button
          onClick={() => router.push('/shop')}
          style={{
            display: 'block',
            background: '#4B176D',
            color: '#fff',
            border: 'none',
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            cursor: 'pointer',
            marginBottom: '2rem'
          }}
        >
          Shop / Credits
        </button>
      </div>

      <div style={{ padding: '0 1rem 2rem' }}>
        <h2 style={{ color: '#A855F7', marginBottom: '1rem' }}>Your Stories</h2>
        {characters.length === 0 ? (
          <p style={{ color: '#BFC0CC' }}>You haven’t created any stories yet.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem' }}>
            {characters.map((char) => (
              <div key={char.id} style={{ background: '#151219', borderRadius: '12px', overflow: 'hidden', border: '1px solid #333' }}>
                {char.image_url && (
                  <img src={char.image_url} alt={char.name} style={{ width: '100%', height: 200, objectFit: 'cover' }} />
                )}
                <div style={{ padding: '0.75rem' }}>
                  <strong>{char.name}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
