/** Taste profile schema version. Bump when the stored shape changes. */
export const TASTE_PROFILE_VERSION = 1 as const

export const TASTE_PROFILE_STORAGE_KEY = 'artradar.tasteProfile.v1'

export type TasteStyleId =
  | 'painting'
  | 'photography'
  | 'sculpture'
  | 'installation'
  | 'video'
  | 'mixed'

export interface TasteStyleOption {
  id: TasteStyleId
  label: string
  description: string
}

export interface TasteArtwork {
  id: string
  artistId: string
  artistSlug: string
  artistName: string
  title: string
  year: number | null
  medium: string | null
  dimensions: string | null
  imageUrl: string
  styleId: TasteStyleId
  styleLabel: string
  /** All styles derived from real artwork or artist fields. */
  styleIds: TasteStyleId[]
  source: 'artwork' | 'sample'
  sourceUrl?: string | null
  license?: string | null
  credit?: string | null
}

export interface TasteCount {
  id: string
  label: string
  count: number
}

export interface TasteArtworkRef {
  id: string
  artistId: string
  artistSlug: string
  artistName: string
  title: string
  year: number | null
  medium: string | null
  dimensions: string | null
  imageUrl: string
  styleId: TasteStyleId
  styleLabel: string
  styleIds?: TasteStyleId[]
  source?: 'artwork' | 'sample'
  sourceUrl?: string | null
  license?: string | null
  credit?: string | null
}

/**
 * Stored taste profile. Other Art Radar features (map, trail, assistant)
 * should read this shape rather than talking to the quiz UI.
 */
export interface TasteProfile {
  version: typeof TASTE_PROFILE_VERSION
  updatedAt: string
  completedAt: string | null
  selectedStyleIds: TasteStyleId[]
  likedArtworkIds: string[]
  skippedArtworkIds: string[]
  likedArtworks: TasteArtworkRef[]
  topStyles: TasteCount[]
  topMediums: TasteCount[]
  summary: string
}

export const EMPTY_TASTE_PROFILE: TasteProfile = {
  version: TASTE_PROFILE_VERSION,
  updatedAt: '',
  completedAt: null,
  selectedStyleIds: [],
  likedArtworkIds: [],
  skippedArtworkIds: [],
  likedArtworks: [],
  topStyles: [],
  topMediums: [],
  summary: '',
}
