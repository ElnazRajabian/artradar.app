import type { Artist } from '@/types'

export function isPublicArtist(
  artist: Pick<Artist, 'approval_status'> | null | undefined
): boolean {
  if (!artist) return false
  return !artist.approval_status || artist.approval_status === 'approved'
}

export function filterPublicArtists<T extends Pick<Artist, 'approval_status'>>(
  artists: T[] | null | undefined
): T[] {
  return (artists || []).filter(isPublicArtist)
}
