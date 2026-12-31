import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ArtistProfileEditor } from './ArtistProfileEditor'
import type { Artist, ArtistArtwork } from '@/types'

export const metadata: Metadata = {
  title: 'Your artist profile',
  robots: { index: false, follow: false },
}

export default async function ArtistProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/artists/login?redirectTo=/artists/profile')

  const { data: profile } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  const artistId = profile?.artist_id
  const { data: artist } = artistId
    ? await supabase.from('artists').select('*').eq('id', artistId).maybeSingle()
    : await supabase.from('artists').select('*').eq('user_id', user.id).maybeSingle()

  if (!artist) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-ink-900 mb-2">No artist profile</h1>
        <p className="text-ink-500">Create your artist profile from the Artists page to get started.</p>
      </div>
    )
  }

  const { data: artworks } = await supabase
    .from('artist_artworks')
    .select('*')
    .eq('artist_id', artist.id)
    .order('sort_order')

  return <ArtistProfileEditor artist={artist as Artist} artworks={(artworks || []) as ArtistArtwork[]} />
}
