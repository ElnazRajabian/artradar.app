import type { TasteStyleId, TasteStyleOption } from './types'

export const TASTE_STYLES: TasteStyleOption[] = [
  {
    id: 'painting',
    label: 'Painting',
    description: 'Canvas, oil, acrylic, and works on a painted surface',
  },
  {
    id: 'photography',
    label: 'Photography',
    description: 'Camera-based images and photographic prints',
  },
  {
    id: 'sculpture',
    label: 'Sculpture',
    description: 'Bronze, steel, carved, and other three-dimensional works',
  },
  {
    id: 'installation',
    label: 'Installation',
    description: 'Works that fill a room or a specific site',
  },
  {
    id: 'video',
    label: 'Video & film',
    description: 'Moving image, film, and animation',
  },
  {
    id: 'mixed',
    label: 'Mixed & conceptual',
    description: 'Mixed media, drawing, and idea-led work',
  },
]

const STYLE_BY_ID = Object.fromEntries(TASTE_STYLES.map((style) => [style.id, style])) as Record<
  TasteStyleId,
  TasteStyleOption
>

const MEDIUM_RULES: { id: TasteStyleId; pattern: RegExp }[] = [
  { id: 'video', pattern: /\b(video|film|cinema|animation|moving image)\b/i },
  { id: 'photography', pattern: /\b(photo|photos|photography|photograph|photographs|c-print|chromogenic|inkjet print)\b/i },
  { id: 'installation', pattern: /\b(installation|site[- ]specific)\b/i },
  { id: 'sculpture', pattern: /\b(sculpture|bronze|steel|ceramic|marble|carv|found object|metal)\b/i },
  { id: 'painting', pattern: /\b(paint|oil|acrylic|watercolou?r|gouache|canvas|linen|tempera)\b/i },
  { id: 'mixed', pattern: /\b(mixed|collage|assemblage|drawing|ink|paper|conceptual|textile|calligraphy)\b/i },
]

export function isTasteStyleId(value: string | null | undefined): value is TasteStyleId {
  return Boolean(value && value in STYLE_BY_ID)
}

export function tasteStyleLabel(id: TasteStyleId): string {
  return STYLE_BY_ID[id]?.label || id
}

function stylesFromText(text: string | null | undefined): TasteStyleId[] {
  const source = text?.trim()
  if (!source) return []
  return MEDIUM_RULES.filter((rule) => rule.pattern.test(source)).map((rule) => rule.id)
}

/**
 * Prefer an explicit artwork style when the optional column exists.
 * Otherwise map real `medium` and, when needed, the artist's bio.
 * Unknown or empty fields stay in mixed & conceptual so we never invent a style.
 */
export function resolveArtworkStyles(input: {
  style?: string | null
  medium?: string | null
  bio?: string | null
}): TasteStyleId[] {
  if (isTasteStyleId(input.style)) return [input.style]
  const fromMedium = stylesFromText(input.medium)
  if (fromMedium.length > 0) return fromMedium
  const fromBio = stylesFromText(input.bio?.replace(/<[^>]*>/g, ' '))
  return fromBio.length > 0 ? fromBio : ['mixed']
}

export function resolveArtworkStyle(input: {
  style?: string | null
  medium?: string | null
  bio?: string | null
}): TasteStyleId {
  return resolveArtworkStyles(input)[0]
}

export function stylesPresentInArtworks(
  artworks: { styleId: TasteStyleId; styleIds?: TasteStyleId[] }[]
): TasteStyleOption[] {
  const present = new Set<TasteStyleId>()
  for (const artwork of artworks) {
    present.add(artwork.styleId)
    for (const styleId of artwork.styleIds || []) present.add(styleId)
  }
  return TASTE_STYLES.filter((style) => present.has(style.id))
}
