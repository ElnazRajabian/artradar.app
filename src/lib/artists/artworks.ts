export const MIN_ARTWORKS = 5

export function parseOptionalYear(value: string | null | undefined): number | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  const year = Number.parseInt(trimmed, 10)
  if (!Number.isFinite(year) || year < 1000 || year > 2100) return null
  return year
}

export const ARTWORK_CURRENCIES = ['AED', 'USD'] as const
export type ArtworkCurrency = (typeof ARTWORK_CURRENCIES)[number]

export function parseOptionalPrice(
  value: string | null | undefined,
  currencyValue?: string | null
): { price: number | null; currency: ArtworkCurrency | null; error: string | null } {
  const trimmed = value?.trim()
  if (!trimmed) return { price: null, currency: null, error: null }
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return { price: null, currency: null, error: 'Price must be a number, for example 5000.' }
  }
  const price = Number.parseFloat(trimmed)
  if (!Number.isFinite(price) || price < 0) {
    return { price: null, currency: null, error: 'Price must be a number, for example 5000.' }
  }
  const currency = (currencyValue || 'AED').trim().toUpperCase()
  if (currency !== 'AED' && currency !== 'USD') {
    return { price: null, currency: null, error: 'Currency must be AED or USD.' }
  }
  return { price, currency, error: null }
}

export function formatArtworkPrice(
  price: number | null | undefined,
  currency?: string | null
): string | null {
  if (price == null || !Number.isFinite(Number(price))) return null
  const amount = Number(price)
  const code = currency === 'USD' ? 'USD' : 'AED'
  return `${code} ${amount.toLocaleString('en-AE', { maximumFractionDigits: 2 })}`
}

export function artworkMetaLine(artwork: {
  year?: number | null
  medium?: string | null
  dimensions?: string | null
  price?: number | null
  price_currency?: string | null
}): string {
  return [
    artwork.year,
    artwork.medium,
    artwork.dimensions,
    formatArtworkPrice(artwork.price, artwork.price_currency),
  ].filter(Boolean).join(' · ')
}

export { artworkDisplayTitle } from '@/lib/artists/validation'
