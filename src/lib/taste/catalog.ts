import { fetchApprovedTasteArtworks } from './artworks'
import { SAMPLE_ARTWORKS } from './sample-collection'
import { resolveArtworkStyles, tasteStyleLabel } from './styles'
import type { TasteArtwork } from './types'

/** When this many real Art Radar artworks exist, samples are no longer shown. */
export const SAMPLE_REPLACE_AT = 15

function sampleToTasteArtwork(record: (typeof SAMPLE_ARTWORKS)[number]): TasteArtwork {
  const artworkType = record.artworkType || ''
  const styleIds = resolveArtworkStyles({
    // Met records use the plural type "Photographs", which medium matching can miss.
    style: /\bphoto/i.test(artworkType) ? 'photography' : undefined,
    medium: [record.artworkType, record.medium].filter(Boolean).join(' '),
  })
  const styleId = styleIds[0]
  return {
    id: record.id,
    artistId: `sample:${record.artist}`,
    artistSlug: '',
    artistName: record.artist,
    title: record.title,
    year: record.year,
    medium: record.medium,
    dimensions: record.dimensions,
    imageUrl: record.imagePath,
    styleId,
    styleLabel: tasteStyleLabel(styleId),
    styleIds,
    source: 'sample',
    sourceUrl: record.sourceUrl,
    license: record.license,
    credit: record.credit,
  }
}

export function getSampleTasteArtworks(): TasteArtwork[] {
  return SAMPLE_ARTWORKS.map(sampleToTasteArtwork)
}

/**
 * Quiz deck:
 * - real approved Art Radar artworks from artists who are open to collaboration
 * - sample collection fills in until 15 real artworks exist
 * Future artist-profile artworks should be added inside fetchApprovedTasteArtworks.
 */
export async function fetchTasteDeck(): Promise<TasteArtwork[]> {
  const real = await fetchApprovedTasteArtworks()
  if (real.length >= SAMPLE_REPLACE_AT) return real

  const seen = new Set(real.map((artwork) => artwork.imageUrl))
  const samples = getSampleTasteArtworks().filter((artwork) => !seen.has(artwork.imageUrl))
  return [...real, ...samples]
}

export function deckUsesSamples(artworks: TasteArtwork[]): boolean {
  return artworks.some((artwork) => artwork.source === 'sample')
}
