'use client'
import { useEffect, useState } from 'react'

export default function AgeGate() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const verified = localStorage.getItem('ageVerified')
    if (!verified) setShow(true)
  }, [])

  function confirm() {
    localStorage.setItem('ageVerified', 'true')
    setShow(false)
  }

  if (!show) return null

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(9,9,13,0.95)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        background: '#151219',
        border: '1px solid #4B176D',
        borderRadius: '16px',
        padding: '2rem',
        maxWidth: '400px',
        textAlign: 'center',
        color: '#F2EDF5'
      }}>
        <h2 style={{ margin: '0 0 1rem', color: '#A855F7', fontFamily: 'serif' }}>NightBite</h2>
        <p style={{ marginBottom: '1.5rem', lineHeight: 1.5 }}>
          This site contains mature content intended for adults only.<br />
          Are you 18 years of age or older?
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <button
            onClick={confirm}
            style={{
              background: '#9E092B',
              color: '#fff',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Yes, I am 18+
          </button>
          <button
            onClick={() => window.location.href = 'https://www.google.com'}
            style={{
              background: 'transparent',
              color: '#BFC0CC',
              border: '1px solid #333',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            No
          </button>
        </div>
      </div>
    </div>
  )
}
