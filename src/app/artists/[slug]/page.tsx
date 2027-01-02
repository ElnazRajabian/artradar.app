import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Globe, Instagram, CheckCircle, Users, ExternalLink } from 'lucide-react'
import { getArtistBySlug } from '@/lib/data/queries'
import { createPublicDataClient } from '@/lib/supabase/server'
import { EventCard } from '@/components/cards/EventCard'
import { GalleryCard } from '@/components/cards/GalleryCard'
import { Badge } from '@/components/ui/Badge'
import { getPlaceholderImage, stripHtml } from '@/lib/utils'
import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbSchema, personSchema } from '@/lib/seo'
import { ArtworkGallery } from '@/components/artists/ArtworkGallery'
import { ArtistPhotoFrame } from '@/components/artists/ArtistBrandTemplate'
import type { Gallery, Event, ArtistArtwork } from '@/types'
import {
  PREVIEW_REAL_ARTISTS,
  PREVIEW_ARTISTS,
  PREVIEW_EDITION_05_EVENT_ID,
  getPreviewArtworks,
  dropSampleArtists,
} from '@/lib/artists/preview-real-artists'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const artist = await getArtistBySlug(slug)
  if (!artist) return {}
  const description = stripHtml(artist.bio)?.slice(0, 160) || `Artist profile: ${artist.name} — Art Radar`
  const imageUrl = artist.profile_image_url || getPlaceholderImage('artist', slug)
  return {
    title: artist.name,
    description,
    openGraph: {
      title: `${artist.name} | Art Radar`,
      description,
      url: `/artists/${slug}`,
      type: 'profile',
      images: [{ url: imageUrl, width: 600, height: 600, alt: artist.name }],
    },
    twitter: { card: 'summary_large_image', title: artist.name, description },
    alternates: { canonical: `/artists/${slug}` },
  }
}

export default async function ArtistPage({ params }: Props) {
  const { slug } = await params
  const artist = await getArtistBySlug(slug)

  if (!artist) notFound()

  const supabase = await createPublicDataClient()

  const [galleryLinks, eventLinks, artworksRes] = await Promise.all([
    supabase.from('gallery_artists').select('gallery:galleries(*)').eq('artist_id', artist.id),
    supabase
      .from('event_artists')
      .select('event:events(*, gallery:galleries(id, name, slug))')
      .eq('artist_id', artist.id),
    supabase.from('artist_artworks').select('*').eq('artist_id', artist.id).order('sort_order'),
  ])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const galleries = ((galleryLinks.data || []).map((r: any) => r.gallery)).filter(Boolean) as Gallery[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const events: Event[] = ((eventLinks.data || []).map((r: any) => r.event)).filter(Boolean) as Event[]
  const isPreviewArtist = PREVIEW_REAL_ARTISTS && PREVIEW_ARTISTS.some((a) => a.id === artist.id)
  const artworks = (isPreviewArtist ? getPreviewArtworks(artist.id) : artworksRes.data || []) as ArtistArtwork[]

  if (isPreviewArtist) {
    const { data: ed05 } = await supabase
      .from('events')
      .select('*, gallery:galleries(id, name, slug)')
      .eq('id', PREVIEW_EDITION_05_EVENT_ID)
      .maybeSingle()
    if (ed05) events.push(ed05 as Event)
  }
  if (PREVIEW_REAL_ARTISTS) {
    const kept = dropSampleArtists(galleries)
    galleries.splice(0, galleries.length, ...kept)
  }

  const imageSrc = artist.profile_image_url || getPlaceholderImage('artist', artist.slug)

  return (
    <div className="animate-fade-in">
      <JsonLd
        data={[
          personSchema(artist),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Artists', path: '/artists' },
            { name: artist.name, path: `/artists/${artist.slug}` },
          ]),
        ]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-5">
              <ArtistPhotoFrame name={artist.name} imageSrc={imageSrc} />

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="type-h1 max-w-full lg:text-[2.5rem]">{artist.name}</h1>
                  {artist.is_verified && <CheckCircle size={18} className="text-blue-500" />}
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {artist.pro_subscription_active && <Badge variant="pro">PRO</Badge>}
                  {artist.is_verified && <Badge variant="verified">Verified</Badge>}
                  {artist.open_to_collaboration && (
                    <Badge className="bg-green-50 border-green-200 text-green-700">
                      <Users size={10} /> Open to Collab
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-ink-500">
                  {[artist.nationality, artist.city, artist.country_of_residence].filter(Boolean).join(' · ')}
                </p>
              </div>

              <div className="space-y-2 text-sm">
                {artist.website && (
                  <a href={artist.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-ink-600 hover:text-gold-600 transition-colors">
                    <Globe size={14} className="text-gold-500" /> Website <ExternalLink size={11} />
                  </a>
                )}
                {artist.instagram && (
                  <a href={`https://instagram.com/${artist.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-ink-600 hover:text-gold-600 transition-colors">
                    <Instagram size={14} className="text-gold-500" /> {artist.instagram} <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Main */}
          <div className="lg:col-span-3 space-y-10">
            {artist.bio && (
              <div>
                <h2 className="type-h2 mb-3">About</h2>
                <div className="gold-divider w-24 mb-4" />
                <div
                  className="prose-art max-w-none"
                  dangerouslySetInnerHTML={{ __html: artist.bio }}
                />
              </div>
            )}

            <ArtworkGallery artworks={artworks} />

            {galleries.length > 0 && (
              <div>
                <h2 className="type-h2 mb-4">Galleries</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {galleries.map((gallery) => (
                    <GalleryCard key={gallery.id} gallery={gallery} />
                  ))}
                </div>
              </div>
            )}

            {events.length > 0 && (
              <div>
                <h2 className="type-h2 mb-4">Exhibitions & Events</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {events.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
