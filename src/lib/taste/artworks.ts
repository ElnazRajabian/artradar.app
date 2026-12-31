import { createPublicDataClient } from '@/lib/supabase/server'
import { isPublicArtist } from '@/lib/artists/visibility'
import type { Artist, ArtistArtwork } from '@/types'
import { resolveArtworkStyles, tasteStyleLabel } from './styles'
import type { TasteArtwork } from './types'

type ArtworkRow = ArtistArtwork & {
  style?: string | null
  artist?: Pick<Artist, 'id' | 'name' | 'slug' | 'approval_status' | 'bio'> | null
}

type ArtistRow = Pick<Artist, 'id' | 'name' | 'slug' | 'bio' | 'profile_image_url' | 'approval_status'>

function toTasteArtwork(input: {
  id: string
  artist: Pick<Artist, 'id' | 'name' | 'slug'>
  title: string
  year: number | null
  medium: string | null
  dimensions: string | null
  imageUrl: string
  style?: string | null
  bio?: string | null
  source: TasteArtwork['source']
}): TasteArtwork {
  const styleIds = resolveArtworkStyles({
    style: input.style,
    medium: input.medium,
    bio: input.bio,
  })
  const styleId = styleIds[0]
  return {
    id: input.id,
    artistId: input.artist.id,
    artistSlug: input.artist.slug,
    artistName: input.artist.name,
    title: input.title,
    year: input.year,
    medium: input.medium,
    dimensions: input.dimensions,
    imageUrl: input.imageUrl,
    styleId,
    styleLabel: tasteStyleLabel(styleId),
    styleIds,
    source: input.source,
  }
}

export async function fetchApprovedTasteArtworks(): Promise<TasteArtwork[]> {
  const supabase = await createPublicDataClient()
  const [artworksRes, artistsRes] = await Promise.all([
    supabase
      .from('artist_artworks')
      .select('*, artist:artists(id, name, slug, approval_status, bio)')
      .order('sort_order'),
    supabase
      .from('artists')
      .select('id, name, slug, bio, profile_image_url, approval_status')
      .order('name'),
  ])

  if (artworksRes.error) {
    console.error('[taste] Failed to load artist_artworks:', artworksRes.error.message)
  }
  if (artistsRes.error) {
    console.error('[taste] Failed to load artists:', artistsRes.error.message)
  }

  const artists = ((artistsRes.data || []) as ArtistRow[]).filter(isPublicArtist)
  const artistsById = new Map(artists.map((artist) => [artist.id, artist]))
  const seenImages = new Set<string>()
  const artistsWithArtworks = new Set<string>()
  const cards: TasteArtwork[] = []

  for (const row of (artworksRes.data || []) as ArtworkRow[]) {
    const joined = row.artist
    const artist = (joined && artistsById.get(joined.id)) || (joined && isPublicArtist(joined) ? joined : null)
    if (!artist || !row.image_url || seenImages.has(row.image_url)) continue
    seenImages.add(row.image_url)
    artistsWithArtworks.add(artist.id)
    cards.push(
      toTasteArtwork({
        id: row.id,
        artist,
        title: row.title,
        year: row.year,
        medium: row.medium,
        dimensions: row.dimensions,
        imageUrl: row.image_url,
        style: row.style,
        bio: artist.bio,
        source: 'artwork',
      })
    )
  }

  // The 15 approved directory artists currently publish a profile image, not
  // artist_artworks rows. Use that real image when no portfolio row exists.
  for (const artist of artists) {
    if (artistsWithArtworks.has(artist.id)) continue
    const imageUrl = artist.profile_image_url?.trim()
    if (!imageUrl || seenImages.has(imageUrl)) continue
    seenImages.add(imageUrl)
    cards.push(
      toTasteArtwork({
        id: `profile:${artist.id}`,
        artist,
        title: artist.name,
        year: null,
        medium: null,
        dimensions: null,
        imageUrl,
        bio: artist.bio,
        source: 'artist-profile',
      })
    )
  }

  return cards
}

export function pickStyleIllustrations(artworks: TasteArtwork[]): Partial<Record<TasteArtwork['styleId'], TasteArtwork>> {
  const illustrations: Partial<Record<TasteArtwork['styleId'], TasteArtwork>> = {}
  const used = new Set<string>()
  for (const artwork of artworks) {
    for (const styleId of artwork.styleIds?.length ? artwork.styleIds : [artwork.styleId]) {
      if (!illustrations[styleId] && !used.has(artwork.id)) {
        illustrations[styleId] = artwork
        used.add(artwork.id)
      }
    }
  }
  for (const artwork of artworks) {
    for (const styleId of artwork.styleIds?.length ? artwork.styleIds : [artwork.styleId]) {
      if (!illustrations[styleId]) illustrations[styleId] = artwork
    }
  }
  return illustrations
}
