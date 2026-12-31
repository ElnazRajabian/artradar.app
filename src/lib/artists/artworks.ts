export const MIN_ARTWORKS = 5

export function parseOptionalYear(value: string | null | undefined): number | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  const year = Number.parseInt(trimmed, 10)
  if (!Number.isFinite(year) || year < 1000 || year > 2100) return null
  return year
}

export function artworkMetaLine(artwork: {
  year?: number | null
  medium?: string | null
  dimensions?: string | null
}): string {
  return [artwork.year, artwork.medium, artwork.dimensions].filter(Boolean).join(' · ')
}
