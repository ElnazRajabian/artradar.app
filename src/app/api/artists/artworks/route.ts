import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { MIN_ARTWORKS, parseOptionalPrice, parseOptionalYear } from '@/lib/artists/artworks'
import { saveArtistImage } from '@/lib/artists/storage'
import {
  artistImageBytesError,
  artworkFieldsError,
  storedArtworkTitle,
} from '@/lib/artists/validation'

export const runtime = 'nodejs'

async function getOwnArtist() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }

  const { data: artist } = await supabase
    .from('artists')
    .select('id, user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!artist) return { error: NextResponse.json({ error: 'No artist profile found' }, { status: 403 }) }
  return { artist, user }
}

function asString(value: FormDataEntryValue | null): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: NextRequest) {
  const auth = await getOwnArtist()
  if ('error' in auth && auth.error) return auth.error
  const artist = auth.artist!

  const form = await request.formData()
  const file = form.get('image')
  const title = storedArtworkTitle(asString(form.get('title')))
  const medium = asString(form.get('medium'))
  const dimensions = asString(form.get('dimensions'))
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Each artwork needs an image.' }, { status: 400 })
  }
  const imageError = await artistImageBytesError(file, 'Artwork image')
  if (imageError) return NextResponse.json({ error: imageError }, { status: 400 })
  const fieldsError = artworkFieldsError({ medium, dimensions })
  if (fieldsError) return NextResponse.json({ error: fieldsError }, { status: 400 })
  const priceResult = parseOptionalPrice(asString(form.get('price')), asString(form.get('price_currency')))
  if (priceResult.error) return NextResponse.json({ error: priceResult.error }, { status: 400 })

  const admin = await createAdminClient()
  const { data: existing } = await admin
    .from('artist_artworks')
    .select('id')
    .eq('artist_id', artist.id)

  const artworkId = crypto.randomUUID()
  const imageUrl = await saveArtistImage({ artistId: artist.id, file, kind: 'artwork', artworkId })
  if (!imageUrl) return NextResponse.json({ error: 'Could not upload the artwork.' }, { status: 500 })

  const { data, error } = await admin
    .from('artist_artworks')
    .insert({
      id: artworkId,
      artist_id: artist.id,
      title,
      year: parseOptionalYear(asString(form.get('year'))),
      medium,
      dimensions,
      price: priceResult.price,
      price_currency: priceResult.currency,
      image_url: imageUrl,
      sort_order: existing?.length || 0,
    })
    .select('*')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ artwork: data })
}

export async function PATCH(request: NextRequest) {
  const auth = await getOwnArtist()
  if ('error' in auth && auth.error) return auth.error
  const artist = auth.artist!

  const form = await request.formData()
  const artworkId = asString(form.get('id'))
  const title = storedArtworkTitle(asString(form.get('title')))
  const medium = asString(form.get('medium'))
  const dimensions = asString(form.get('dimensions'))
  if (!artworkId) {
    return NextResponse.json({ error: 'Artwork id is required.' }, { status: 400 })
  }
  const fieldsError = artworkFieldsError({ medium, dimensions })
  if (fieldsError) return NextResponse.json({ error: fieldsError }, { status: 400 })
  const priceResult = parseOptionalPrice(asString(form.get('price')), asString(form.get('price_currency')))
  if (priceResult.error) return NextResponse.json({ error: priceResult.error }, { status: 400 })

  const admin = await createAdminClient()
  const { data: current } = await admin
    .from('artist_artworks')
    .select('*')
    .eq('id', artworkId)
    .eq('artist_id', artist.id)
    .maybeSingle()

  if (!current) return NextResponse.json({ error: 'Artwork not found' }, { status: 404 })

  let imageUrl = current.image_url as string
  const file = form.get('image')
  if (file instanceof File && file.size > 0) {
    const imageError = await artistImageBytesError(file, 'Artwork image')
    if (imageError) return NextResponse.json({ error: imageError }, { status: 400 })
    const uploaded = await saveArtistImage({ artistId: artist.id, file, kind: 'artwork', artworkId })
    if (!uploaded) return NextResponse.json({ error: 'Could not upload the artwork.' }, { status: 500 })
    imageUrl = uploaded
  }

  const { data, error } = await admin
    .from('artist_artworks')
    .update({
      title,
      year: parseOptionalYear(asString(form.get('year'))),
      medium,
      dimensions,
      price: priceResult.price,
      price_currency: priceResult.currency,
      image_url: imageUrl,
    })
    .eq('id', artworkId)
    .eq('artist_id', artist.id)
    .select('*')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ artwork: data })
}

export async function DELETE(request: NextRequest) {
  const auth = await getOwnArtist()
  if ('error' in auth && auth.error) return auth.error
  const artist = auth.artist!

  const artworkId = request.nextUrl.searchParams.get('id')
  if (!artworkId) return NextResponse.json({ error: 'Artwork id is required.' }, { status: 400 })

  const admin = await createAdminClient()
  const { data: existing } = await admin
    .from('artist_artworks')
    .select('id')
    .eq('artist_id', artist.id)

  if ((existing?.length || 0) <= MIN_ARTWORKS) {
    return NextResponse.json(
      { error: `You must keep at least ${MIN_ARTWORKS} artworks.` },
      { status: 400 }
    )
  }

  const { error } = await admin
    .from('artist_artworks')
    .delete()
    .eq('id', artworkId)
    .eq('artist_id', artist.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
