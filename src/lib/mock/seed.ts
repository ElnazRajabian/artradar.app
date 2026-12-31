import type { AdminProfile, Artist, ArtistArtwork } from '@/types'

export const MOCK_ADMIN_EMAIL = 'admin@artradar.local'
export const MOCK_ADMIN_PASSWORD = 'ArtRadarAdmin1!'
export const MOCK_ADMIN_ID = 'aaaaaaaa-0000-0000-0000-000000000001'

export const MOCK_PENDING_ARTIST_EMAIL = 'pending.artist@artradar.local'
export const MOCK_PENDING_ARTIST_PASSWORD = 'ArtistDemo1!'
export const MOCK_PENDING_ARTIST_USER_ID = 'bbbbbbbb-0000-0000-0000-000000000001'
export const MOCK_PENDING_ARTIST_ID = '22222222-0099-0099-0099-000000000099'

const now = '2026-03-01T00:00:00.000Z'

function artist(
  partial: Pick<Artist, 'id' | 'name' | 'slug' | 'nationality' | 'city' | 'bio' | 'instagram'> &
    Partial<Artist>
): Artist {
  return {
    website: null,
    profile_image_url: `https://picsum.photos/seed/${partial.slug}/800/800`,
    open_to_collaboration: false,
    is_verified: false,
    pro_subscription_active: false,
    pro_ends_at: null,
    stripe_customer_id: null,
    created_at: now,
    user_id: null,
    approval_status: 'approved',
    ...partial,
  }
}

export const SEED_ARTISTS: Artist[] = [
  artist({
    id: '22222222-0001-0001-0001-000000000001',
    name: 'Ebtisam AbdulAziz',
    slug: 'ebtisam-abdulaziz',
    nationality: 'Emirati',
    city: 'Dubai',
    bio: 'Pioneering Emirati conceptual artist whose work explores language, identity, and the female experience through photography, installation, and video.',
    instagram: '@ebtisam_abdulaziz',
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0002-0002-0002-000000000002',
    name: 'Hassan Sharif',
    slug: 'hassan-sharif',
    nationality: 'Emirati',
    city: 'Dubai',
    bio: 'Legendary Emirati artist known as the father of contemporary art in the UAE.',
    instagram: '@hassansharif_art',
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0003-0003-0003-000000000003',
    name: 'Shirin Neshat',
    slug: 'shirin-neshat',
    nationality: 'Iranian',
    city: 'New York',
    bio: 'Internationally acclaimed Iranian-American visual artist and filmmaker.',
    website: 'https://shirinneshat.com',
    instagram: '@shirinneshatofficial',
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0004-0004-0004-000000000004',
    name: 'Ayman Zedani',
    slug: 'ayman-zedani',
    nationality: 'Saudi',
    city: 'Dubai',
    bio: 'Saudi multidisciplinary artist working in sculpture, installation, and public art.',
    instagram: '@aymanzedani',
    open_to_collaboration: true,
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0005-0005-0005-000000000005',
    name: 'Nadia Kaabi-Linke',
    slug: 'nadia-kaabi-linke',
    nationality: 'Tunisian-Ukrainian',
    city: 'Dubai',
    bio: 'Conceptual artist working at the intersection of sociopolitical issues and aesthetics.',
    website: 'https://nadiakaabilinke.com',
    instagram: '@nadiakaabilinke',
    open_to_collaboration: true,
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0006-0006-0006-000000000006',
    name: 'Tarek Al-Ghoussein',
    slug: 'tarek-al-ghoussein',
    nationality: 'Kuwaiti-Palestinian',
    city: 'Dubai',
    bio: 'Photographer and conceptual artist exploring identity, displacement, and belonging.',
    instagram: '@tareka_g',
  }),
  artist({
    id: '22222222-0007-0007-0007-000000000007',
    name: 'Rokni Haerizadeh',
    slug: 'rokni-haerizadeh',
    nationality: 'Iranian',
    city: 'Dubai',
    bio: 'Iranian artist known for large-scale figurative paintings and animations.',
    instagram: '@roknihaerizadeh',
    open_to_collaboration: true,
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0008-0008-0008-000000000008',
    name: 'Ramin Haerizadeh',
    slug: 'ramin-haerizadeh',
    nationality: 'Iranian',
    city: 'Dubai',
    bio: 'Iranian artist working in photography, video, and performance.',
    instagram: '@raminhaerizadeh',
    open_to_collaboration: true,
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0009-0009-0009-000000000009',
    name: 'Monira Al Qadiri',
    slug: 'monira-al-qadiri',
    nationality: 'Kuwaiti',
    city: 'Dubai',
    bio: 'Artist working in video, sculpture, and performance exploring Gulf heritage.',
    website: 'https://moniraalqadiri.com',
    instagram: '@moniraalqadiri',
    open_to_collaboration: true,
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0010-0010-0010-000000000010',
    name: 'Maitha Hamdan',
    slug: 'maitha-hamdan',
    nationality: 'Emirati',
    city: 'Dubai',
    bio: 'Emirati visual artist exploring cultural identity and memory.',
    instagram: '@maithahamdan',
    open_to_collaboration: true,
  }),
  artist({
    id: '22222222-0011-0011-0011-000000000011',
    name: 'Faig Ahmed',
    slug: 'faig-ahmed',
    nationality: 'Azerbaijani',
    city: 'Dubai',
    bio: 'Contemporary artist known for deconstructing traditional Azerbaijani carpet patterns.',
    website: 'https://faigahmed.com',
    instagram: '@faigahmedart',
    open_to_collaboration: true,
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0012-0012-0012-000000000012',
    name: 'Sophia Al-Maria',
    slug: 'sophia-al-maria',
    nationality: 'Qatari-American',
    city: 'Dubai',
    bio: 'Artist, filmmaker, and author who coined the term Gulf Futurism.',
    instagram: '@sophia_al_maria',
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0013-0013-0013-000000000013',
    name: 'Wael Shawky',
    slug: 'wael-shawky',
    nationality: 'Egyptian',
    city: 'Dubai',
    bio: 'Egyptian artist known for video works exploring Islamic history and Arab identity.',
    instagram: '@waelshawky',
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: '22222222-0014-0014-0014-000000000014',
    name: 'Moza Al Matrooshi',
    slug: 'moza-al-matrooshi',
    nationality: 'Emirati',
    city: 'Dubai',
    bio: 'Emerging Emirati sculptor exploring sustainability, craft, and urban environments.',
    instagram: '@mozaalmatrooshi',
    open_to_collaboration: true,
  }),
  artist({
    id: '22222222-0015-0015-0015-000000000015',
    name: 'Khalil Rabah',
    slug: 'khalil-rabah',
    nationality: 'Palestinian',
    city: 'Dubai',
    bio: 'Artist working with found objects, archives, and institutional critique.',
    instagram: '@khalilrabah',
    open_to_collaboration: true,
    is_verified: true,
    pro_subscription_active: true,
  }),
  artist({
    id: MOCK_PENDING_ARTIST_ID,
    name: 'Layla Al Mansoori',
    slug: 'layla-al-mansoori',
    nationality: 'Emirati',
    city: 'Dubai',
    bio: '<p>Painter working with desert light, family archives, and quiet interiors. Submitted for Art Radar review.</p>',
    instagram: '@laylaalmansoori',
    website: 'https://example.com/layla',
    open_to_collaboration: true,
    user_id: MOCK_PENDING_ARTIST_USER_ID,
    approval_status: 'pending',
  }),
]

function artwork(
  artistId: string,
  index: number,
  title: string,
  extras: Partial<ArtistArtwork> = {}
): ArtistArtwork {
  return {
    id: `${artistId.slice(0, 24)}${String(index).padStart(12, '0')}`.slice(0, 36),
    artist_id: artistId,
    title,
    year: extras.year ?? 2024,
    medium: extras.medium ?? 'Mixed media',
    dimensions: extras.dimensions ?? '80 × 60 cm',
    image_url: extras.image_url || `https://picsum.photos/seed/${artistId}-${index}/800/600`,
    sort_order: index,
    created_at: now,
  }
}

export const SEED_ARTWORKS: ArtistArtwork[] = [
  artwork('22222222-0004-0004-0004-000000000004', 0, 'Lattice Study', { year: 2023, medium: 'Bronze', dimensions: '45 × 30 × 20 cm' }),
  artwork('22222222-0004-0004-0004-000000000004', 1, 'Desert Geometry', { year: 2024, medium: 'Steel', dimensions: '120 × 80 cm' }),
  artwork('22222222-0004-0004-0004-000000000004', 2, 'Night Pattern', { year: 2022, medium: 'Ink on paper', dimensions: '70 × 50 cm' }),
  artwork('22222222-0004-0004-0004-000000000004', 3, 'Courtyard Fragment', { year: 2025, medium: 'Installation', dimensions: 'Variable' }),
  artwork('22222222-0004-0004-0004-000000000004', 4, 'Five Arches', { year: 2021, medium: 'Sculpture', dimensions: '90 × 40 × 40 cm' }),
  artwork(MOCK_PENDING_ARTIST_ID, 0, 'Interior with Date Palms', { year: 2024, medium: 'Oil on canvas', dimensions: '100 × 80 cm' }),
  artwork(MOCK_PENDING_ARTIST_ID, 1, 'Archive Room', { year: 2023, medium: 'Oil on linen', dimensions: '90 × 70 cm' }),
  artwork(MOCK_PENDING_ARTIST_ID, 2, 'Late Afternoon', { year: 2025, medium: 'Acrylic', dimensions: '60 × 60 cm' }),
  artwork(MOCK_PENDING_ARTIST_ID, 3, 'Family Album', { year: 2022, medium: 'Mixed media', dimensions: '50 × 40 cm' }),
  artwork(MOCK_PENDING_ARTIST_ID, 4, 'Quiet Courtyard', { year: 2024, medium: 'Oil on canvas', dimensions: '110 × 90 cm' }),
]

export const SEED_PROFILES: AdminProfile[] = [
  {
    id: MOCK_ADMIN_ID,
    role: 'super_admin',
    gallery_id: null,
    artist_id: null,
    created_at: now,
  },
  {
    id: MOCK_PENDING_ARTIST_USER_ID,
    role: 'artist',
    gallery_id: null,
    artist_id: MOCK_PENDING_ARTIST_ID,
    created_at: now,
  },
]
