'use client'
import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import Cropper from 'react-easy-crop'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function EditProfile() {
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bannerSrc, setBannerSrc] = useState<string | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null)
  const [message, setMessage] = useState('')
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return router.push('/login')

      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      if (data) {
        setUsername(data.username || '')
        setBio(data.bio || '')
        setAvatarUrl(data.avatar_url || '')
      }
    }
    load()
  }, [router])

  const onCropComplete = useCallback((_: any, pixels: any) => {
    setCroppedAreaPixels(pixels)
  }, [])

  function onBannerChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.[0]) {
      const reader = new FileReader()
      reader.onload = () => setBannerSrc(reader.result as string)
      reader.readAsDataURL(e.target.files[0])
    }
  }

  async function getCroppedBanner() {
    if (!bannerSrc || !croppedAreaPixels) return null
    const image = new Image()
    image.src = bannerSrc
    await new Promise(r => image.onload = r)

    const canvas = document.createElement('canvas')
    canvas.width = croppedAreaPixels.width
    canvas.height = croppedAreaPixels.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(
      image,
      croppedAreaPixels.x, croppedAreaPixels.y,
      croppedAreaPixels.width, croppedAreaPixels.height,
      0, 0, croppedAreaPixels.width, croppedAreaPixels.height
    )
    return new Promise<Blob>((resolve) => canvas.toBlob(b => resolve(b!), 'image/jpeg'))
  }

  async function save() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    let bannerUrl = ''
    const blob = await getCroppedBanner()
    if (blob) {
      const fileName = `${session.user.id}-banner-${Date.now()}.jpg`
      await supabase.storage.from('character-images').upload(fileName, blob)
      const { data } = supabase.storage.from('character-images').getPublicUrl(fileName)
      bannerUrl = data.publicUrl
    }

    const { error } = await supabase.from('profiles').upsert({
      id: session.user.id,
      username,
      bio,
      avatar_url: avatarUrl,
      banner_url: bannerUrl || undefined
    })

    setMessage(error ? error.message : 'Saved!')
    if (!error) setTimeout(() => router.push('/profile'), 800)
  }

  return (
    <div style={{ padding: '1.5rem', color: '#F2EDF5', maxWidth: '500px', margin: '0 auto' }}>
      <button onClick={() => router.back()} style={{ background: 'transparent', color: '#A855F7', border: '1px solid #4B176D', padding: '0.5rem 1rem', borderRadius: '8px', marginBottom: '1rem' }}>
        ← Back
      </button>
      <h1 style={{ color: '#A855F7' }}>Edit Profile</h1>

      <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)}
        style={{ width: '100%', padding: '0.75rem', margin: '0.5rem 0', background: '#151219', color: '#F2EDF5', border: '1px solid #333', borderRadius: '0.5rem' }} />

      <textarea placeholder="Bio" value={bio} onChange={e => setBio(e.target.value)}
        style={{ width: '100%', padding: '0.75rem', margin: '0.5rem 0', background: '#151219', color: '#F2EDF5', border: '1px solid #333', borderRadius: '0.5rem', minHeight: '80px' }} />

      <input placeholder="Avatar image URL" value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)}
        style={{ width: '100%', padding: '0.75rem', margin: '0.5rem 0', background: '#151219', color: '#F2EDF5', border: '1px solid #333', borderRadius: '0.5rem' }} />

      <p style={{ margin: '1rem 0 0.5rem' }}>Banner (crop to fit)</p>
      <input type="file" accept="image/*" onChange={onBannerChange} style={{ marginBottom: '1rem', color: '#F2EDF5' }} />

      {bannerSrc && (
        <div style={{ position: 'relative', width: '100%', height: '200px', marginBottom: '1rem' }}>
          <Cropper
            image={bannerSrc}
            crop={crop}
            zoom={zoom}
            aspect={16 / 5}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>
      )}

      <button onClick={save}
        style={{ width: '100%', padding: '0.75rem', background: '#9E092B', color: '#fff', border: 'none', borderRadius: '0.5rem', marginTop: '1rem' }}>
        Save
      </button>
      {message && <p style={{ marginTop: '1rem', color: '#A855F7' }}>{message}</p>}
    </div>
  )
}
