import { NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { isMockMode } from '@/lib/mock/enabled'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: artist } = await supabase
    .from('artists')
    .select('id, user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!artist) return NextResponse.json({ error: 'No artist profile found' }, { status: 403 })

  const form = await request.formData()
  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 })
  }

  let publicUrl: string | null = null

  if (isMockMode()) {
    const { mkdirSync, writeFileSync } = await import('fs')
    const path = await import('path')
    const ext = file.name.includes('.') ? file.name.split('.').pop() : 'jpg'
    const filename = `${artist.id}.${ext}`
    const dir = path.join(process.cwd(), 'public', 'mock-uploads')
    mkdirSync(dir, { recursive: true })
    writeFileSync(path.join(dir, filename), Buffer.from(await file.arrayBuffer()))
    publicUrl = `/mock-uploads/${filename}`
  } else {
    const admin = await createAdminClient()
    const ext = file.name.includes('.') ? file.name.split('.').pop() : 'jpg'
    const storagePath = `artist/${artist.id}/${Date.now()}-profile.${ext}`
    const { error } = await admin.storage.from('artist-images').upload(storagePath, file, {
      upsert: true,
      contentType: file.type || undefined,
      cacheControl: '3600',
    })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    publicUrl = admin.storage.from('artist-images').getPublicUrl(storagePath).data.publicUrl
  }

  const admin = await createAdminClient()
  const { error: updateError } = await admin
    .from('artists')
    .update({ profile_image_url: publicUrl })
    .eq('id', artist.id)
    .eq('user_id', user.id)

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })
  return NextResponse.json({ publicUrl })
}
