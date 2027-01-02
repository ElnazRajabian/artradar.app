import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { uniqueArtistSlug, normalizeBio } from '@/lib/artists/slug'
import { MIN_ARTWORKS, parseOptionalPrice, parseOptionalYear } from '@/lib/artists/artworks'
import { saveArtistImage } from '@/lib/artists/storage'
import {
  artistImageBytesError,
  artworkFieldsError,
  bioValidationError,
  normalizeInstagramHandle,
  profileFieldsError,
  storedArtworkTitle,
} from '@/lib/artists/validation'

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
    const countryOfResidence = asString(form.get('country_of_residence'))
    const bio = asString(form.get('bio'))
    const website = asString(form.get('website'))
    const instagram = normalizeInstagramHandle(asString(form.get('instagram')))
    const openToCollaboration = asString(form.get('open_to_collaboration')) === 'true'
    const photo = form.get('photo')
    const artworkCount = Number.parseInt(asString(form.get('artwork_count')) || '0', 10)
    const artworks: { file: File; title: string; year: number | null; medium: string; dimensions: string; price: number | null; price_currency: string | null }[] = []

    for (let i = 0; i < artworkCount; i += 1) {
      const file = form.get(`artwork_image_${i}`)
      const title = storedArtworkTitle(asString(form.get(`artwork_title_${i}`)))
      const medium = asString(form.get(`artwork_medium_${i}`))
      const dimensions = asString(form.get(`artwork_dimensions_${i}`))
      if (!(file instanceof File) || file.size === 0) {
        return NextResponse.json(
          { error: 'Each artwork needs an image.' },
          { status: 400 }
        )
      }
      const imageError = await artistImageBytesError(file, `Artwork ${i + 1} image`)
      if (imageError) {
        return NextResponse.json({ error: imageError }, { status: 400 })
      }
      const fieldsError = artworkFieldsError({ medium, dimensions })
      if (fieldsError) {
        return NextResponse.json({ error: fieldsError }, { status: 400 })
      }
      const priceResult = parseOptionalPrice(
        asString(form.get(`artwork_price_${i}`)),
        asString(form.get(`artwork_currency_${i}`))
      )
      if (priceResult.error) {
        return NextResponse.json({ error: priceResult.error }, { status: 400 })
      }
      artworks.push({
        file,
        title,
        year: parseOptionalYear(asString(form.get(`artwork_year_${i}`))),
        medium,
        dimensions,
        price: priceResult.price,
        price_currency: priceResult.currency,
      })
    }

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Name, email, and password are required.' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
    }
    const bioError = bioValidationError(bio)
    if (bioError) {
      return NextResponse.json({ error: bioError }, { status: 400 })
    }
    const profileFieldsMessage = profileFieldsError({
      nationality,
      instagram,
      country_of_residence: countryOfResidence,
    })
    if (profileFieldsMessage) {
      return NextResponse.json({ error: profileFieldsMessage }, { status: 400 })
    }
    if (photo instanceof File && photo.size > 0) {
      const photoError = await artistImageBytesError(photo, 'Profile photo')
      if (photoError) {
        return NextResponse.json({ error: photoError }, { status: 400 })
      }
    }
    if (artworks.length < MIN_ARTWORKS) {
      return NextResponse.json(
        { error: `Please upload at least ${MIN_ARTWORKS} artworks.` },
        { status: 400 }
      )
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
      profileImageUrl = await saveArtistImage({ artistId, file: photo, kind: 'profile' })
    }

    const { error: artistError } = await admin.from('artists').insert({
      id: artistId,
      name,
      slug,
      nationality,
      city: city || null,
      country_of_residence: countryOfResidence,
      bio: normalizeBio(bio),
      website: website || null,
      instagram,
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

    for (let index = 0; index < artworks.length; index += 1) {
      const artwork = artworks[index]
      const artworkId = crypto.randomUUID()
      const imageUrl = await saveArtistImage({
        artistId,
        file: artwork.file,
        kind: 'artwork',
        artworkId,
      })
      if (!imageUrl) {
        return NextResponse.json({ error: 'Could not upload one of the artworks.' }, { status: 500 })
      }
      const { error: artworkError } = await admin.from('artist_artworks').insert({
        id: artworkId,
        artist_id: artistId,
        title: artwork.title,
        year: artwork.year,
        medium: artwork.medium,
        dimensions: artwork.dimensions,
        price: artwork.price,
        price_currency: artwork.price_currency,
        image_url: imageUrl,
        sort_order: index,
      })
      if (artworkError) {
        return NextResponse.json({ error: artworkError.message }, { status: 500 })
      }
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
