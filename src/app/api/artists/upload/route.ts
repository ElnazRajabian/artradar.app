import { NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { saveArtistImage } from '@/lib/artists/storage'
import { artistImageBytesError } from '@/lib/artists/validation'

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
  const imageError = await artistImageBytesError(file, 'Profile photo')
  if (imageError) return NextResponse.json({ error: imageError }, { status: 400 })

  const publicUrl = await saveArtistImage({ artistId: artist.id, file, kind: 'profile' })
  if (!publicUrl) return NextResponse.json({ error: 'Could not upload the photo.' }, { status: 500 })

  const admin = await createAdminClient()
  const { error: updateError } = await admin
    .from('artists')
    .update({ profile_image_url: publicUrl })
    .eq('id', artist.id)
    .eq('user_id', user.id)

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })
  return NextResponse.json({ publicUrl })
}
