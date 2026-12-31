import { createPublicDataClient } from '@/lib/supabase/server'
import { isPublicArtist } from '@/lib/artists/visibility'
import type { Artist, ArtistArtwork } from '@/types'
import { resolveArtworkStyle, tasteStyleLabel } from './styles'
import type { TasteArtwork } from './types'

type ArtworkRow = ArtistArtwork & {
  style?: string | null
  artist?: Pick<Artist, 'id' | 'name' | 'slug' | 'approval_status'> | null
}

export async function fetchApprovedTasteArtworks(): Promise<TasteArtwork[]> {
  const supabase = await createPublicDataClient()
  const { data, error } = await supabase
    .from('artist_artworks')
    .select('*, artist:artists(id, name, slug, approval_status)')
    .order('sort_order')

  if (error) {
    console.error('[taste] Failed to load artworks:', error.message)
    return []
  }

  const artworks: TasteArtwork[] = []
  for (const row of (data || []) as ArtworkRow[]) {
    const artist = row.artist
    if (!artist || !isPublicArtist(artist) || !row.image_url) continue
    const styleId = resolveArtworkStyle({ style: row.style, medium: row.medium })
    artworks.push({
      id: row.id,
      artistId: artist.id,
      artistSlug: artist.slug,
      artistName: artist.name,
      title: row.title,
      year: row.year,
      medium: row.medium,
      dimensions: row.dimensions,
      imageUrl: row.image_url,
      styleId,
      styleLabel: tasteStyleLabel(styleId),
    })
  }

  return artworks
}

export function pickStyleIllustrations(artworks: TasteArtwork[]): Partial<Record<TasteArtwork['styleId'], TasteArtwork>> {
  const illustrations: Partial<Record<TasteArtwork['styleId'], TasteArtwork>> = {}
  for (const artwork of artworks) {
    if (!illustrations[artwork.styleId]) illustrations[artwork.styleId] = artwork
  }
  return illustrations
}
