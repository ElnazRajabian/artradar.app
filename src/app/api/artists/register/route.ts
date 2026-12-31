import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { uniqueArtistSlug, normalizeBio } from '@/lib/artists/slug'
import { isMockMode } from '@/lib/mock/enabled'

export const runtime = 'nodejs'

function asString(value: FormDataEntryValue | null): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData()
    const email = asString(form.get('email')).toLowerCase()
    const password = asString(form.get('password'))
    const name = asString(form.get('name'))
    const nationality = asString(form.get('nationality'))
    const city = asString(form.get('city'))
    const bio = asString(form.get('bio'))
    const website = asString(form.get('website'))
    const instagram = asString(form.get('instagram'))
    const openToCollaboration = asString(form.get('open_to_collaboration')) === 'true'
    const photo = form.get('photo')

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Name, email, and password are required.' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
    }

    const admin = await createAdminClient()
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (createError || !created.user) {
      return NextResponse.json(
        { error: createError?.message || 'Could not create your account.' },
        { status: 400 }
      )
    }

    const userId = created.user.id
    const slug = await uniqueArtistSlug(name, async (candidate) => {
      const { data } = await admin.from('artists').select('id').eq('slug', candidate).maybeSingle()
      return Boolean(data)
    })

    const artistId = crypto.randomUUID()
    let profileImageUrl: string | null = null

    if (photo instanceof File && photo.size > 0) {
      profileImageUrl = await saveArtistPhoto(artistId, photo)
    }

    const { error: artistError } = await admin.from('artists').insert({
      id: artistId,
      name,
      slug,
      nationality: nationality || null,
      city: city || null,
      bio: normalizeBio(bio),
      website: website || null,
      instagram: instagram || null,
      profile_image_url: profileImageUrl,
      open_to_collaboration: openToCollaboration,
      is_verified: false,
      pro_subscription_active: false,
      user_id: userId,
      approval_status: 'pending',
    })

    if (artistError) {
      return NextResponse.json({ error: artistError.message }, { status: 500 })
    }

    const { error: profileError } = await admin.from('admin_profiles').insert({
      id: userId,
      role: 'artist',
      artist_id: artistId,
      gallery_id: null,
    })

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    const supabase = await createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      return NextResponse.json({
        ok: true,
        pending: true,
        signedIn: false,
        message: 'Profile submitted. Sign in to edit it while it is reviewed.',
      })
    }

    return NextResponse.json({ ok: true, pending: true, signedIn: true, slug })
  } catch (error) {
    console.error('artist register error:', error)
    return NextResponse.json({ error: 'Could not submit your profile.' }, { status: 500 })
  }
}

async function saveArtistPhoto(artistId: string, file: File): Promise<string | null> {
  if (isMockMode()) {
    const { mkdirSync, writeFileSync } = await import('fs')
    const path = await import('path')
    const ext = file.name.includes('.') ? file.name.split('.').pop() : 'jpg'
    const filename = `${artistId}.${ext}`
    const dir = path.join(process.cwd(), 'public', 'mock-uploads')
    mkdirSync(dir, { recursive: true })
    const buffer = Buffer.from(await file.arrayBuffer())
    writeFileSync(path.join(dir, filename), buffer)
    return `/mock-uploads/${filename}`
  }

  const admin = await createAdminClient()
  const ext = file.name.includes('.') ? file.name.split('.').pop() : 'jpg'
  const storagePath = `artist/${artistId}/${Date.now()}-profile.${ext}`
  const { error } = await admin.storage.from('artist-images').upload(storagePath, file, {
    upsert: true,
    contentType: file.type || undefined,
    cacheControl: '3600',
  })
  if (error) {
    console.error('artist photo upload failed:', error)
    return null
  }
  const { data } = admin.storage.from('artist-images').getPublicUrl(storagePath)
  return data.publicUrl
}
