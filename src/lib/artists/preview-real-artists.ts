import type { Artist, ArtistArtwork } from '@/types'

/**
 * PREVIEW ONLY (GB-120): real Art Radar artists shown instead of the 15 seeded
 * sample profiles (ids 22222222-…). Nothing here is written to Supabase.
 *
 * When this flag is true, public artist listings show ONLY the profiles below
 * plus any real (non-sample) artist already stored in the database, and the
 * sample profiles are hidden everywhere they would otherwise appear.
 * Production should instead run artists-real-profiles.sql after approval and
 * ship with this flag set to false (or the file removed).
 */
export const PREVIEW_REAL_ARTISTS = true

/** Seeded sample profiles all use ids of the form 22222222-00NN-… */
export function isSampleArtistId(id: string | null | undefined): boolean {
  return !!id && id.startsWith('22222222-')
}

const CREATED = '2027-01-02T00:00:00.000Z'

function artist(
  n: number,
  fields: Pick<Artist, 'name' | 'slug' | 'nationality' | 'city' | 'bio' | 'website' | 'instagram' | 'profile_image_url'>
): Artist {
  return {
    id: `aaaa0000-0120-0120-0120-${String(n).padStart(12, '0')}`,
    ...fields,
    open_to_collaboration: false,
    is_verified: false,
    pro_subscription_active: false,
    pro_ends_at: null,
    stripe_customer_id: null,
    created_at: CREATED,
    approval_status: 'approved',
  }
}

export const PREVIEW_ARTISTS: Artist[] = [
  artist(1, {
    name: 'Camelia Mohebi',
    slug: 'camelia-mohebi',
    nationality: 'Emirati',
    city: 'Dubai',
    website: 'https://www.cameliamohebi.com/',
    instagram: '@camelia__mohebi',
    profile_image_url: '/images/artists-preview/camelia-mohebi/profile.jpg',
    bio:
      '<p>Camelia Mohebi is a multidisciplinary Emirati visual artist, designer, entrepreneur and art therapist, born in Dubai in 1978. She works across painting, illustration, multimedia and sculptural forms, building richly detailed, layered works.</p>' +
      '<p>She first gained national recognition in 2009 through the inaugural Emirati Expressions exhibition in Abu Dhabi. Over the past decade her practice has moved in a more conceptual, introspective direction, shaped by her studies in art therapy, and her multimedia compositions incorporate sound and symbolism.</p>' +
      '<p>Her work has been shown in New York, London, Milan, the Canary Islands and the UAE, including her solo exhibition <em>Signals</em> at Sotheby\'s Dubai in 2022. She is one of the artists in <em>Observers of Change: Art from the UAE (1971–2025)</em>, presented by Barjeel Art Foundation and Dubai Culture at Etihad Museum, and she joined Art Radar Edition 05 there on 19 December 2026.</p>' +
      '<h3>Selected exhibitions</h3>' +
      '<ul>' +
      '<li>2026 · Made in the UAE, JD Malat Gallery, Alserkal Avenue, Dubai</li>' +
      '<li>2025 · Observers of Change, Dubai Culture and Barjeel Art Foundation, Etihad Museum, Dubai</li>' +
      '<li>2025 · Solo booth with RAI, Abu Dhabi Art Fair, Manarat Al Saadiyat, Abu Dhabi</li>' +
      '<li>2025 · The Imaginary Museum, RAI, Manarat Al Saadiyat, Abu Dhabi</li>' +
      '<li>2022 · Signals (solo), Sotheby\'s Gallery, DIFC, Dubai, and 54 The Gallery, London</li>' +
      '<li>2018 · Does Size Matter, 100 Bogart Gallery, New York</li>' +
      '</ul>',
  }),
  artist(2, {
    name: 'Khalil Abdulwahid',
    slug: 'khalil-abdulwahid',
    nationality: 'Emirati',
    city: 'Dubai',
    website: null,
    instagram: null,
    profile_image_url: '/images/artists-preview/khalil-abdulwahid/profile.jpg',
    bio:
      '<p>Khalil Abdulwahid is an Emirati visual artist based in Dubai, working primarily in painting and video. A self-taught painter, he is known for interiors without human figures, built up with thick lines, heavy shapes and sombre colours that convey a sense of loneliness and absence.</p>' +
      '<p>He has been Visual Arts Manager at Dubai Culture and Arts Authority since 2008, supporting young and established artists and overseeing AIR Dubai, a residency programme run with the Delfina Foundation, Tashkeel, ArtAsiaPacific and Art Dubai. His work has been shown in exhibitions including FotoFest International and the Abu Dhabi Festival\'s <em>Portrait of a Nation</em>.</p>' +
      '<p>At Art Radar Edition 05 at Etihad Museum on 19 December 2026, during the visit to Barjeel Art Foundation\'s <em>Observers of Change</em>, he spoke about his work and guided the group through the exhibition.</p>',
  }),
  artist(3, {
    name: 'Mohammed Al Qassab',
    slug: 'mohammed-al-qassab',
    nationality: 'Emirati',
    city: 'Dubai',
    website: null,
    instagram: null,
    profile_image_url: '/images/artists-preview/mohammed-al-qassab/profile.jpg',
    bio:
      '<p>Mohammed Al Qassab is an Emirati multimedia artist, born in Dubai in 1960. He began his career with figure drawing and turned to abstract art in the 1990s. He is a member of the Emirates Fine Arts Society, where he has served on the Board of Directors and founded its Outreach programme.</p>' +
      '<p>He represented the UAE at the 56th Venice Biennale in 2015 and was artist-in-residence at The Art House in Düsseldorf in 2014. He has twice won the gold prize at GCC fine art exhibitions (1989 and 2013), and his works are held in the collections of the Barjeel Art Foundation, the Sharjah Museum of Art and UAE government collections.</p>' +
      '<p>He is one of the exhibiting artists in <em>Observers of Change: Art from the UAE (1971–2025)</em> by Barjeel Art Foundation at Etihad Museum, and he joined Art Radar Edition 05 there on 19 December 2026, standing beside his work.</p>' +
      '<h3>Selected exhibitions</h3>' +
      '<ul>' +
      '<li>2015 · 1980 – Today: Exhibitions in the United Arab Emirates, UAE National Pavilion, 56th Venice Biennale</li>' +
      '<li>2010 · Arabian Heritage from Sharjah to Japan, Museum of Art, Ishikawa, Kanazawa, Japan</li>' +
      '<li>2004 · Rathaiyyat (Elegies), solo exhibition, Sharjah</li>' +
      '<li>1993, 1995, 1997 · Sharjah Biennial</li>' +
      '<li>1989 · First GCC Fine Arts Exhibition, Abu Dhabi (gold prize)</li>' +
      '</ul>',
  }),
]

function artwork(
  artistIndex: number,
  n: number,
  title: string,
  image: string,
  extra: { year?: number; medium?: string; dimensions?: string } = {}
): ArtistArtwork {
  const a = PREVIEW_ARTISTS[artistIndex]
  return {
    id: `aaaa0000-0120-0120-02${String(artistIndex + 1).padStart(2, '0')}-${String(n).padStart(12, '0')}`,
    artist_id: a.id,
    title,
    year: extra.year ?? null,
    medium: extra.medium ?? null,
    dimensions: extra.dimensions ?? null,
    image_url: `/images/artists-preview/${a.slug}/${image}`,
    sort_order: n,
    created_at: CREATED,
  }
}

export const PREVIEW_ARTWORKS: ArtistArtwork[] = [
  // Camelia Mohebi — series titles as listed on cameliamohebi.com/portfolio; years not stated there.
  artwork(0, 1, 'Sohail series', 'sohail-series.jpg'),
  artwork(0, 2, 'Macrocell and The Blueprint of Light', 'macrocell-and-the-blueprint-of-light.jpg'),
  artwork(0, 3, 'Luminous Cells', 'luminous-cells.jpg'),
  artwork(0, 4, 'Purified by Light', 'purified-by-light.jpg'),
  artwork(0, 5, 'Frequency', 'frequency.jpg'),
  artwork(0, 6, 'The Sea Seduction', 'the-sea-seduction.jpg'),
  // Khalil Abdulwahid — Jordan National Gallery of Fine Arts.
  artwork(1, 1, 'Untitled', 'untitled-1993.jpg', { year: 1993 }),
  // Mohammed Al Qassab — Barjeel Art Foundation, Universes in Universe, Dubai Collection.
  artwork(2, 1, 'Untitled', 'untitled-1986.jpg', { year: 1986, medium: 'Oil on board', dimensions: '64 × 100 cm' }),
  artwork(2, 2, 'Untitled', 'untitled-1987.jpg', { year: 1987, medium: 'Oil on canvas', dimensions: '76 × 51 cm' }),
  artwork(2, 3, 'Broken Sofa', 'broken-sofa-1989.jpg', { year: 1989, medium: 'Oil on canvas', dimensions: '120 × 150 cm' }),
  artwork(2, 4, 'Untitled', 'untitled-2019.jpg', { year: 2019 }),
]

/** Edition 05 (Etihad Museum, 19 Dec 2026): all three artists took part. */
export const PREVIEW_EDITION_05_EVENT_ID = '3d8d71dc-29d6-47d1-851d-bc3d68d20188'
export const PREVIEW_EDITION_05_SLUG = 'art-and-architecture-tour-at-etihad-museum'

export function getPreviewArtistBySlug(slug: string): Artist | null {
  return PREVIEW_ARTISTS.find((a) => a.slug === slug) ?? null
}

export function getPreviewArtworks(artistId: string): ArtistArtwork[] {
  return PREVIEW_ARTWORKS.filter((w) => w.artist_id === artistId).sort((a, b) => a.sort_order - b.sort_order)
}

/**
 * Merge database artists with the preview profiles: drop seeded samples, add the
 * three real profiles (unless a real row with the same slug already exists), sort by name.
 */
export function applyPreviewArtists<T extends Pick<Artist, 'id' | 'slug' | 'name'>>(
  rows: T[] | null | undefined,
  q?: string
): (T | Artist)[] {
  const db = (rows || []).filter((a) => !isSampleArtistId(a.id))
  const slugs = new Set(db.map((a) => a.slug))
  let merged: (T | Artist)[] = [...db, ...PREVIEW_ARTISTS.filter((a) => !slugs.has(a.slug))]
  if (q) {
    const needle = q.toLowerCase()
    merged = merged.filter((a) => a.name.toLowerCase().includes(needle))
  }
  return merged.sort((a, b) => a.name.localeCompare(b.name))
}

/** Remove seeded sample artists from any joined list (gallery pages, news, event cards). */
export function dropSampleArtists<T extends { id: string } | null | undefined>(rows: T[] | null | undefined): T[] {
  return (rows || []).filter((a): a is T => !!a && !isSampleArtistId((a as { id: string }).id))
}
