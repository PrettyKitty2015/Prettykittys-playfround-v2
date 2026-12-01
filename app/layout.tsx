import type { Metadata } from 'next'
import './globals.css'
import AgeGate from './components/AgeGate'

export const metadata: Metadata = {
  title: 'NightBite',
  description: 'Where imagination runs wild, fantasies come alive, and every story has a little bite.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AgeGate />
        {children}
      </body>
    </html>
  )
}
