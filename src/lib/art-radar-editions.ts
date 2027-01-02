/**
 * Art Radar editions shown in the Past Events section.
 *
 * Display-only metadata keyed by the event slug in the `events` table, so the
 * past events page can show the edition number, the approved title, a one-line
 * summary and a small photo gallery without changing the database schema.
 * Photos are static files under /public/images/events/<folder>/.
 */

export interface EditionPhoto {
  src: string
  alt: string
  width: number
  height: number
}

export interface ArtRadarEdition {
  edition: number
  /** Approved display title (the stored title is left unchanged). */
  title: string
  /** One-line English summary shown on the past event card and detail page. */
  summary: string
  photos: EditionPhoto[]
}

function photos(folder: string, sizes: [number, number][], alt: string): EditionPhoto[] {
  return sizes.map(([width, height], i) => ({
    src: `/images/events/${folder}/${String(i + 1).padStart(2, '0')}.jpg`,
    alt: `${alt}, photo ${i + 1}`,
    width,
    height,
  }))
}

const EDITIONS: Record<string, ArtRadarEdition> = {
  'art-walk-talk-at-alserkal-avenue': {
    edition: 1,
    title: 'Alserkal Avenue',
    summary:
      'Art Radar’s first gathering, an evening gallery walk at Alserkal Avenue with visits to Leila Heller Gallery, The Third Line, Ishara Art Foundation, Firetti Contemporary and Efie Gallery.',
    photos: photos(
      'edition-01',
      [[1280, 720], [1280, 960], [1280, 960], [960, 1280], [1080, 810]],
      'Art Radar Edition 01 at Alserkal Avenue'
    ),
  },
  'guided-tour-at-jameel-arts-centre': {
    edition: 2,
    title: 'Guided Tour at Jameel Arts Centre',
    summary:
      'A Sunday morning guided tour at Jameel Arts Centre in Al Jaddaf, with a stop at Studio Kamal, a recreated photography studio from Khartoum.',
    photos: photos(
      'edition-02',
      [[1400, 1050], [1400, 987], [1400, 1050], [1400, 1050], [1400, 1050]],
      'Art Radar Edition 02, guided tour at Jameel Arts Centre'
    ),
  },
  'the-courtyard-story-19982026': {
    edition: 3,
    title: 'The Courtyard Story: 1998–2026',
    summary:
      'An afternoon at The Courtyard in Al Quoz, where founder and architect Dariush Zandi shared the story of the creative hub, followed by visits to his Photography Museum and Total Arts Gallery.',
    photos: photos(
      'edition-03',
      [[1050, 1400], [1050, 1400], [1400, 1050], [1050, 1400], [1400, 1050], [1400, 1050], [1400, 1050], [1141, 1400], [1400, 1050]],
      'Art Radar Edition 03, The Courtyard Story'
    ),
  },
  'the-al-khayat-avenue': {
    edition: 4,
    title: 'Al Khayat Avenue Art Walk',
    summary:
      'An evening art walk through the galleries and art spaces of Al Khayat Avenue in Al Quoz, where art, craft and design meet.',
    photos: photos(
      'edition-04',
      [[1400, 1050], [1050, 1400], [1400, 1050], [1400, 1050], [1400, 1050], [1280, 960]],
      'Art Radar Edition 04, Al Khayat Avenue art walk'
    ),
  },
  'art-and-architecture-tour-at-etihad-museum': {
    edition: 5,
    title: 'Art & Architecture Tour at Etihad Museum',
    summary:
      'An evening at Etihad Museum in Jumeirah 1 with a presentation on the museum’s architecture, a tour of UAE history, and the Barjeel Art Foundation exhibition “Observers of Change”.',
    photos: photos(
      'edition-05',
      [[1280, 960], [1280, 960], [1280, 960], [1280, 960], [1280, 960], [1280, 960], [1280, 720], [960, 1280], [1280, 960]],
      'Art Radar Edition 05, Art & Architecture Tour at Etihad Museum'
    ),
  },
}

export function getArtRadarEdition(slug: string | null | undefined): ArtRadarEdition | null {
  if (!slug) return null
  return EDITIONS[slug] ?? null
}

export function formatEditionLabel(edition: number): string {
  return `Edition ${String(edition).padStart(2, '0')}`
}
