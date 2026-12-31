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
  { id: 'photography', pattern: /\b(photo|photography|photograph|c-print|chromogenic|inkjet print)\b/i },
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

/**
 * Prefer an explicit artwork style when the optional column exists.
 * Otherwise map the real `medium` field. Unknown or empty mediums
 * stay in mixed & conceptual so we never invent a style.
 */
export function resolveArtworkStyle(input: {
  style?: string | null
  medium?: string | null
}): TasteStyleId {
  if (isTasteStyleId(input.style)) return input.style
  const medium = input.medium?.trim()
  if (!medium) return 'mixed'
  for (const rule of MEDIUM_RULES) {
    if (rule.pattern.test(medium)) return rule.id
  }
  return 'mixed'
}

export function stylesPresentInArtworks(
  artworks: { styleId: TasteStyleId }[]
): TasteStyleOption[] {
  const present = new Set(artworks.map((artwork) => artwork.styleId))
  return TASTE_STYLES.filter((style) => present.has(style.id))
}
