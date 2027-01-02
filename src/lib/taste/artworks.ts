import { createPublicDataClient } from '@/lib/supabase/server'
import { isPublicArtist } from '@/lib/artists/visibility'
import { PREVIEW_REAL_ARTISTS, isSampleArtistId } from '@/lib/artists/preview-real-artists'
import type { Artist, ArtistArtwork } from '@/types'
import { resolveArtworkStyles, tasteStyleLabel } from './styles'
import type { TasteArtwork } from './types'

type ArtworkRow = ArtistArtwork & {
  style?: string | null
  artist?: Pick<Artist, 'id' | 'name' | 'slug' | 'approval_status' | 'bio' | 'profile_image_url' | 'open_to_collaboration'> | null
}

function isPortraitUrl(imageUrl: string, profileImageUrl?: string | null): boolean {
  const url = imageUrl.trim()
  if (!url) return true
  if (profileImageUrl && url === profileImageUrl.trim()) return true
  return /\/profile\.(jpe?g|png|webp)(\?|$)/i.test(url)
}

export async function fetchApprovedTasteArtworks(): Promise<TasteArtwork[]> {
  const supabase = await createPublicDataClient()
  const { data, error } = await supabase
    .from('artist_artworks')
    .select('*, artist:artists(id, name, slug, approval_status, bio, profile_image_url, open_to_collaboration)')
    .order('sort_order')

  if (error) {
    console.error('[taste] Failed to load artist_artworks:', error.message)
    return []
  }

  const seenImages = new Set<string>()
  const cards: TasteArtwork[] = []

  for (const row of (data || []) as ArtworkRow[]) {
    const artist = row.artist
    if (!artist || !isPublicArtist(artist) || !row.image_url) continue
    if (!artist.open_to_collaboration) continue
    if (PREVIEW_REAL_ARTISTS && isSampleArtistId(artist.id)) continue
    if (isPortraitUrl(row.image_url, artist.profile_image_url)) continue
    if (seenImages.has(row.image_url)) continue
    seenImages.add(row.image_url)

    const styleIds = resolveArtworkStyles({
      style: row.style,
      medium: row.medium,
      bio: artist.bio,
    })
    const styleId = styleIds[0]
    cards.push({
      id: row.id,
      artistId: artist.id,
      artistSlug: artist.slug,
      artistName: artist.name,
      title: row.title?.trim() || 'Untitled',
      year: row.year,
      medium: row.medium,
      dimensions: row.dimensions,
      imageUrl: row.image_url,
      styleId,
      styleLabel: tasteStyleLabel(styleId),
      styleIds,
      source: 'artwork',
    })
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
