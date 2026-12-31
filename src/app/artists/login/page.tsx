import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ArtistLoginForm } from './ArtistLoginForm'

export const metadata: Metadata = {
  title: 'Artist login',
  robots: { index: false, follow: false },
}

export default function ArtistLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] flex items-center justify-center text-ink-500">Loading...</div>}>
      <ArtistLoginForm />
    </Suspense>
  )
}
