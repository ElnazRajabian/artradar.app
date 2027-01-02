import { NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { normalizeBio } from '@/lib/artists/slug'
import { bioValidationError, normalizeInstagramHandle, profileFieldsError } from '@/lib/artists/validation'

export const runtime = 'nodejs'

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function PATCH(request: Request) {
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

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid profile update.' }, { status: 400 })
  }

  const name = asString((body as { name?: unknown }).name)
  const bio = typeof (body as { bio?: unknown }).bio === 'string' ? (body as { bio: string }).bio : ''
  if (!name) return NextResponse.json({ error: 'Name is required.' }, { status: 400 })

  const bioError = bioValidationError(bio)
  if (bioError) return NextResponse.json({ error: bioError }, { status: 400 })

  const nationality = asString((body as { nationality?: unknown }).nationality)
  const instagram = normalizeInstagramHandle(asString((body as { instagram?: unknown }).instagram))
  const countryOfResidence = asString((body as { country_of_residence?: unknown }).country_of_residence)
  const profileError = profileFieldsError({
    nationality,
    instagram,
    country_of_residence: countryOfResidence,
  })
  if (profileError) return NextResponse.json({ error: profileError }, { status: 400 })

  const admin = await createAdminClient()
  const { error } = await admin
    .from('artists')
    .update({
      name,
      bio: normalizeBio(bio),
      nationality,
      city: asString((body as { city?: unknown }).city) || null,
      country_of_residence: countryOfResidence,
      website: asString((body as { website?: unknown }).website) || null,
      instagram,
      open_to_collaboration: Boolean((body as { open_to_collaboration?: unknown }).open_to_collaboration),
    })
    .eq('id', artist.id)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
