import type { Metadata } from 'next'
import Link from 'next/link'
import { createPublicDataClient } from '@/lib/supabase/server'
import { ArtistCover } from '@/components/artists/ArtistBrandTemplate'
import { EmptyState, PageHeader } from '@/components/ui/Typography'
import { filterPublicArtists } from '@/lib/artists/visibility'
import type { Artist } from '@/types'
import { PREVIEW_REAL_ARTISTS, applyPreviewArtists } from '@/lib/artists/preview-real-artists'

export const metadata: Metadata = {
  title: 'Artists',
  description: "Discover artists in Dubai and the UAE — profiles, exhibitions, galleries, and collaborations. Browse the artist directory.",
  keywords: ['artists Dubai', 'UAE artists', 'Dubai art scene', 'artist directory'],
  openGraph: {
    title: 'Artists | Art Radar',
    description: "Discover artists in Dubai's art scene — profiles, exhibitions, and collaborations.",
    url: '/artists',
  },
  alternates: { canonical: '/artists' },
  robots: { index: true, follow: true },
}

interface Props {
  searchParams: Promise<{ q?: string }>
}

export default async function ArtistsPage({ searchParams }: Props) {
  const params = await searchParams
  const supabase = await createPublicDataClient()

  let query = supabase.from('artists').select('*').order('name')
  if (params.q && !PREVIEW_REAL_ARTISTS) {
    query = query.ilike('name', `%${params.q}%`)
  }
  const { data: artistsData } = await query
  const artists = PREVIEW_REAL_ARTISTS
    ? (applyPreviewArtists(filterPublicArtists((artistsData || []) as Artist[]), params.q) as Artist[])
    : filterPublicArtists((artistsData || []) as Artist[])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full min-w-0">
      <PageHeader
        eyebrow="Profiles"
        title="Artists"
        description="Discover artists in Dubai and the UAE — bios, exhibitions, and gallery connections."
      />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8 -mt-2">
        <p className="text-sm text-ink-600">
          Are you an artist? Create your profile and we will review it before it appears here.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/artists/login" className="text-sm text-gold-600 hover:text-gold-700 px-2">
            Artist login
          </Link>
          <Link
            href="/artists/join"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-gold-600 bg-gold-500 px-4 text-sm font-medium text-white hover:bg-gold-600"
          >
            Create your artist profile
          </Link>
        </div>
      </div>

      {artists.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {artists.map((artist) => (
            <Link key={artist.id} href={`/artists/${artist.slug}`} className="artist-cover-link block" aria-label={artist.name}>
              <ArtistCover name={artist.name} />
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="No artists found" description="Try a different search or check back later." />
      )}
    </div>
  )
}
