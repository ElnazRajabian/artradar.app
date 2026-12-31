import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Offline',
  robots: { index: false, follow: false },
}

export default function OfflinePage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <h1 className="type-h1 mb-3">You are offline</h1>
      <p className="type-body mb-6">
        Art Radar needs a connection for live artist, gallery, and artwork data. Your saved taste profile stays on this device.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-lg bg-gold-500 px-4 py-2 text-sm font-medium text-white"
      >
        Try home again
      </Link>
    </div>
  )
}
