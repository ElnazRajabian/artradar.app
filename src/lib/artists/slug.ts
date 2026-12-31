import { slugify } from '@/lib/utils'

export async function uniqueArtistSlug(
  name: string,
  exists: (slug: string) => Promise<boolean>
): Promise<string> {
  const base = slugify(name) || 'artist'
  let slug = base
  let n = 2
  while (await exists(slug)) {
    slug = `${base}-${n}`
    n += 1
  }
  return slug
}

export function normalizeBio(bio: string | null | undefined): string | null {
  const value = bio?.trim()
  if (!value) return null
  if (/<[a-z][\s\S]*>/i.test(value)) return value
  return value
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, '<br />')}</p>`)
    .join('')
}
