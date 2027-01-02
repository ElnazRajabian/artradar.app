import { isKnownCountry } from '@/lib/artists/countries'

export const BIO_MIN_WORDS = 50
export const BIO_MAX_WORDS = 150
export const MAX_ARTIST_IMAGE_BYTES = 5 * 1024 * 1024
export const ARTIST_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'
export const ARTIST_IMAGE_HINT = 'JPG, PNG or WebP · max 5 MB'
export const UNTITLED_ARTWORK = 'Untitled'

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const ALLOWED_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp'])

export function bioPlainText(bio: string | null | undefined): string {
  return (bio || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

export function bioToEditorText(bio: string | null | undefined): string {
  return (bio || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function countBioWords(bio: string | null | undefined): number {
  const text = bioPlainText(bio)
  if (!text) return 0
  return text.split(' ').length
}

export function bioValidationError(bio: string | null | undefined): string | null {
  const words = countBioWords(bio)
  if (words < BIO_MIN_WORDS) {
    return `Bio must be at least ${BIO_MIN_WORDS} words. It is currently ${words}.`
  }
  if (words > BIO_MAX_WORDS) {
    return `Bio must be ${BIO_MAX_WORDS} words or fewer. It is currently ${words}.`
  }
  return null
}

export function artworkDisplayTitle(title: string | null | undefined): string {
  const value = title?.trim()
  return value || UNTITLED_ARTWORK
}

export function storedArtworkTitle(title: string | null | undefined): string {
  return artworkDisplayTitle(title)
}

function fileExtension(name: string): string {
  const parts = name.toLowerCase().split('.')
  return parts.length > 1 ? parts.pop() || '' : ''
}

export function artistImageError(file: File | null | undefined, label = 'Image'): string | null {
  if (!file || file.size === 0) return `${label} is required.`
  const extension = fileExtension(file.name)
  const typeOk = !file.type || ALLOWED_IMAGE_TYPES.has(file.type)
  const extensionOk = ALLOWED_IMAGE_EXTENSIONS.has(extension)
  if (!typeOk || !extensionOk) {
    return `${label} must be a JPG, PNG, or WebP file.`
  }
  if (file.size > MAX_ARTIST_IMAGE_BYTES) {
    return `${label} must be 5 MB or smaller.`
  }
  return null
}

export async function artistImageBytesError(file: File, label = 'Image'): Promise<string | null> {
  const basic = artistImageError(file, label)
  if (basic) return basic

  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  const isWebp =
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50

  if (!isJpeg && !isPng && !isWebp) {
    return `${label} must be a JPG, PNG, or WebP file.`
  }
  return null
}

export function artworkFieldsError(fields: {
  medium?: string | null
  dimensions?: string | null
}): string | null {
  if (!fields.medium?.trim()) return 'Each artwork needs a medium.'
  if (!fields.dimensions?.trim()) return 'Each artwork needs dimensions.'
  return null
}

export function normalizeInstagramHandle(value: string | null | undefined): string {
  const trimmed = (value || '').trim()
  if (!trimmed) return ''
  const withoutUrl = trimmed
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/\/+$/, '')
  const handle = withoutUrl.replace(/^@+/, '')
  return handle ? `@${handle}` : ''
}

export function profileFieldsError(fields: {
  nationality?: string | null
  instagram?: string | null
  country_of_residence?: string | null
}): string | null {
  if (!fields.nationality?.trim()) return 'Nationality is required.'
  const instagram = normalizeInstagramHandle(fields.instagram)
  if (!instagram) return 'Instagram is required.'
  if (!/^@[A-Za-z0-9._]{1,30}$/.test(instagram)) {
    return 'Instagram must be a handle such as @handle.'
  }
  if (!fields.country_of_residence?.trim()) return 'Country of residence is required.'
  if (!isKnownCountry(fields.country_of_residence.trim())) return 'Choose a country of residence from the list.'
  return null
}
