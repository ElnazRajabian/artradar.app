import {
  EMPTY_TASTE_PROFILE,
  TASTE_PROFILE_STORAGE_KEY,
  TASTE_PROFILE_VERSION,
  type TasteArtwork,
  type TasteArtworkRef,
  type TasteCount,
  type TasteProfile,
  type TasteStyleId,
} from './types'
import { tasteStyleLabel } from './styles'

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function isTasteProfile(value: unknown): value is TasteProfile {
  if (!value || typeof value !== 'object') return false
  const profile = value as TasteProfile
  return profile.version === TASTE_PROFILE_VERSION && Array.isArray(profile.likedArtworkIds)
}

export function readTasteProfile(): TasteProfile | null {
  if (!canUseStorage()) return null
  try {
    const raw = window.localStorage.getItem(TASTE_PROFILE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    return isTasteProfile(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function writeTasteProfile(profile: TasteProfile): void {
  if (!canUseStorage()) return
  window.localStorage.setItem(TASTE_PROFILE_STORAGE_KEY, JSON.stringify(profile))
  window.dispatchEvent(new Event('artradar-taste-profile'))
}

export function clearTasteProfile(): void {
  if (!canUseStorage()) return
  window.localStorage.removeItem(TASTE_PROFILE_STORAGE_KEY)
  window.dispatchEvent(new Event('artradar-taste-profile'))
}

export function toTasteArtworkRef(artwork: TasteArtwork): TasteArtworkRef {
  return {
    id: artwork.id,
    artistId: artwork.artistId,
    artistSlug: artwork.artistSlug,
    artistName: artwork.artistName,
    title: artwork.title,
    year: artwork.year,
    medium: artwork.medium,
    dimensions: artwork.dimensions,
    imageUrl: artwork.imageUrl,
    styleId: artwork.styleId,
    styleLabel: artwork.styleLabel,
    styleIds: artwork.styleIds,
    source: artwork.source,
  }
}

function rankCounts(entries: Map<string, TasteCount>): TasteCount[] {
  return Array.from(entries.values()).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

export function deriveTasteInsights(likedArtworks: TasteArtworkRef[]): {
  topStyles: TasteCount[]
  topMediums: TasteCount[]
  summary: string
} {
  const styleCounts = new Map<string, TasteCount>()
  const mediumCounts = new Map<string, TasteCount>()

  for (const artwork of likedArtworks) {
    const styleIds = artwork.styleIds?.length ? artwork.styleIds : [artwork.styleId]
    for (const styleId of styleIds) {
      const style = styleCounts.get(styleId) || {
        id: styleId,
        label: tasteStyleLabel(styleId),
        count: 0,
      }
      style.count += 1
      styleCounts.set(styleId, style)
    }

    const mediumLabel = artwork.medium?.trim()
    if (mediumLabel) {
      const key = mediumLabel.toLowerCase()
      const medium = mediumCounts.get(key) || { id: key, label: mediumLabel, count: 0 }
      medium.count += 1
      mediumCounts.set(key, medium)
    }
  }

  const topStyles = rankCounts(styleCounts)
  const topMediums = rankCounts(mediumCounts)
  return {
    topStyles,
    topMediums,
    summary: buildTasteSummary(likedArtworks, topStyles, topMediums),
  }
}

function buildTasteSummary(
  likedArtworks: TasteArtworkRef[],
  topStyles: TasteCount[],
  topMediums: TasteCount[]
): string {
  const likedCount = likedArtworks.length
  if (likedCount === 0) {
    return 'You skipped every card this time. Start again whenever you like — your taste can stay open.'
  }

  const stylePhrase =
    topStyles.length === 0
      ? 'a mix of works'
      : topStyles.length === 1
        ? topStyles[0].label.toLowerCase()
        : `${topStyles[0].label.toLowerCase()} and ${topStyles[1].label.toLowerCase()}`

  const mediumPhrase =
    topMediums.length > 0 ? ` You often paused on ${topMediums[0].label.toLowerCase()}.` : ''

  const allProfiles = likedArtworks.every((artwork) => artwork.source === 'artist-profile')
  const countPhrase = allProfiles
    ? likedCount === 1
      ? '1 artist'
      : `${likedCount} artists`
    : likedCount === 1
      ? '1 work'
      : `${likedCount} works`
  return `You kept ${countPhrase} on your radar. Your likes lean toward ${stylePhrase}.${mediumPhrase} Keep art on your radar.`
}

export function buildTasteProfile(input: {
  selectedStyleIds: TasteStyleId[]
  likedArtworks: TasteArtwork[]
  skippedArtworkIds: string[]
  completed?: boolean
}): TasteProfile {
  const likedArtworks = input.likedArtworks.map(toTasteArtworkRef)
  const insights = deriveTasteInsights(likedArtworks)
  const now = new Date().toISOString()
  return {
    ...EMPTY_TASTE_PROFILE,
    version: TASTE_PROFILE_VERSION,
    updatedAt: now,
    completedAt: input.completed ? now : null,
    selectedStyleIds: input.selectedStyleIds,
    likedArtworkIds: likedArtworks.map((artwork) => artwork.id),
    skippedArtworkIds: input.skippedArtworkIds,
    likedArtworks,
    ...insights,
  }
}

export function hasCompletedTasteProfile(profile: TasteProfile | null): boolean {
  return Boolean(profile?.completedAt)
}
