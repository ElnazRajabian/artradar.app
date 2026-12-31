import type { Metadata } from 'next'
import Link from 'next/link'
import { ArtistJoinForm, ArtistJoinHeader } from './ArtistJoinForm'

export const metadata: Metadata = {
  title: 'Create your artist profile',
  description: 'Sign up as an artist on Art Radar. Profiles are reviewed before they appear publicly.',
  robots: { index: false, follow: false },
}

export default function ArtistJoinPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 w-full min-w-0">
      <ArtistJoinHeader />
      <ArtistJoinForm />
      <p className="text-center text-sm text-ink-500 mt-6">
        Already have a profile?{' '}
        <Link href="/artists/login" className="text-gold-600 hover:text-gold-700">
          Artist login
        </Link>
      </p>
    </div>
  )
}
