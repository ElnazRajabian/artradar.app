import { createAdminClient } from '@/lib/supabase/server'
import { isMockMode } from '@/lib/mock/enabled'
import { artistImageBytesError } from '@/lib/artists/validation'

function fileExt(file: File): string {
  return file.name.includes('.') ? file.name.split('.').pop() || 'jpg' : 'jpg'
}

export async function saveArtistImage(opts: {
  artistId: string
  file: File
  kind: 'profile' | 'artwork'
  artworkId?: string
}): Promise<string | null> {
  const imageError = await artistImageBytesError(opts.file, opts.kind === 'profile' ? 'Profile photo' : 'Artwork image')
  if (imageError) {
    console.error('artist image rejected:', imageError)
    return null
  }

  const ext = fileExt(opts.file)

  if (isMockMode()) {
    const { mkdirSync, writeFileSync } = await import('fs')
    const path = await import('path')
    const filename =
      opts.kind === 'profile'
        ? `${opts.artistId}.${ext}`
        : `${opts.artistId}-${opts.artworkId || Date.now()}.${ext}`
    const dir = path.join(process.cwd(), 'public', 'mock-uploads')
    mkdirSync(dir, { recursive: true })
    writeFileSync(path.join(dir, filename), Buffer.from(await opts.file.arrayBuffer()))
    return `/mock-uploads/${filename}`
  }

  const admin = await createAdminClient()
  const storagePath =
    opts.kind === 'profile'
      ? `artist/${opts.artistId}/${Date.now()}-profile.${ext}`
      : `artist-artworks/${opts.artistId}/${Date.now()}-${opts.artworkId || 'work'}.${ext}`

  const { error } = await admin.storage.from('artist-images').upload(storagePath, opts.file, {
    upsert: true,
    contentType: opts.file.type || undefined,
    cacheControl: '3600',
  })
  if (error) {
    console.error('artist image upload failed:', error)
    return null
  }
  return admin.storage.from('artist-images').getPublicUrl(storagePath).data.publicUrl
}
