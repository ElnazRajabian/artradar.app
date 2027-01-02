'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Label, Select } from '@/components/ui/Input'
import { COUNTRIES } from '@/lib/artists/countries'
import { Logo } from '@/components/brand/Logo'
import { MIN_ARTWORKS, parseOptionalPrice } from '@/lib/artists/artworks'
import { OPEN_TO_COLLABORATION_HELP } from '@/lib/artists/collaboration-copy'
import {
  ARTIST_IMAGE_ACCEPT,
  ARTIST_IMAGE_HINT,
  BIO_MAX_WORDS,
  BIO_MIN_WORDS,
  artistImageError,
  bioValidationError,
  countBioWords,
  profileFieldsError,
} from '@/lib/artists/validation'

interface ArtworkDraft {
  title: string
  year: string
  medium: string
  dimensions: string
  price: string
  currency: 'AED' | 'USD'
  file: File | null
  imageError: string
}

function emptyArtwork(): ArtworkDraft {
  return { title: '', year: '', medium: '', dimensions: '', price: '', currency: 'AED', file: null, imageError: '' }
}

export function ArtistJoinForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [photoName, setPhotoName] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [artworks, setArtworks] = useState<ArtworkDraft[]>(
    Array.from({ length: MIN_ARTWORKS }, () => emptyArtwork())
  )
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    nationality: '',
    city: '',
    country_of_residence: '',
    bio: '',
    website: '',
    instagram: '',
    open_to_collaboration: false,
  })

  const bioWords = countBioWords(form.bio)

  function updateArtwork(index: number, patch: Partial<ArtworkDraft>) {
    setArtworks((current) => current.map((artwork, i) => (i === index ? { ...artwork, ...patch } : artwork)))
  }

  function chooseArtworkImage(index: number, file: File | null, input: HTMLInputElement) {
    if (!file) {
      updateArtwork(index, { file: null, imageError: '' })
      return
    }
    const imageError = artistImageError(file, 'Artwork image')
    if (imageError) {
      input.value = ''
      updateArtwork(index, { file: null, imageError })
      return
    }
    updateArtwork(index, { file, imageError: '' })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const bioError = bioValidationError(form.bio)
    if (bioError) {
      setLoading(false)
      setError(bioError)
      return
    }
    const profileError = profileFieldsError(form)
    if (profileError) {
      setLoading(false)
      setError(profileError)
      return
    }

    const photoInput = e.currentTarget.elements.namedItem('photo')
    const photo = photoInput instanceof HTMLInputElement ? photoInput.files?.[0] : undefined
    if (photo) {
      const imageError = artistImageError(photo, 'Profile photo')
      if (imageError) {
        setLoading(false)
        setPhotoError(imageError)
        setError(imageError)
        return
      }
    }

    if (artworks.length < MIN_ARTWORKS) {
      setLoading(false)
      setError(`Please add at least ${MIN_ARTWORKS} artworks.`)
      return
    }

    for (let index = 0; index < artworks.length; index += 1) {
      const artwork = artworks[index]
      if (!artwork.file) {
        setLoading(false)
        setError(`Artwork ${index + 1} needs an image.`)
        return
      }
      const imageError = artistImageError(artwork.file, `Artwork ${index + 1} image`)
      if (imageError) {
        setLoading(false)
        setError(imageError)
        return
      }
      if (!artwork.medium.trim() || !artwork.dimensions.trim()) {
        setLoading(false)
        setError(`Artwork ${index + 1} needs a medium and dimensions.`)
        return
      }
      const priceResult = parseOptionalPrice(artwork.price, artwork.currency)
      if (priceResult.error) {
        setLoading(false)
        setError(`Artwork ${index + 1}: ${priceResult.error}`)
        return
      }
    }

    const data = new FormData(e.currentTarget)
    data.set('open_to_collaboration', form.open_to_collaboration ? 'true' : 'false')
    data.set('artwork_count', String(artworks.length))
    artworks.forEach((artwork, index) => {
      if (artwork.file) data.set(`artwork_image_${index}`, artwork.file)
      data.set(`artwork_title_${index}`, artwork.title.trim())
      data.set(`artwork_year_${index}`, artwork.year.trim())
      data.set(`artwork_medium_${index}`, artwork.medium.trim())
      data.set(`artwork_dimensions_${index}`, artwork.dimensions.trim())
      data.set(`artwork_price_${index}`, artwork.price.trim())
      data.set(`artwork_currency_${index}`, artwork.currency)
    })

    const res = await fetch('/api/artists/register', { method: 'POST', body: data })
    const payload = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(payload.error || 'Could not submit your profile.')
      return
    }

    setDone(true)
    router.refresh()
  }

  if (done) {
    return (
      <div className="bg-card border border-ink-200 rounded-lg p-6 text-center space-y-4">
        <h2 className="font-serif text-2xl text-ink-900">Profile submitted</h2>
        <p className="text-ink-600 text-sm">
          Thank you. Your artist profile is pending review and will appear on Art Radar after an admin approves it.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Link href="/artists/profile">
            <Button variant="gold">Edit your profile</Button>
          </Link>
          <Link href="/artists">
            <Button variant="outline">Back to Artists</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card border border-ink-200 rounded-lg p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Full name *</Label>
            <Input id="name" name="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input id="email" name="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="password">Password *</Label>
            <Input id="password" name="password" type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="nationality">Nationality *</Label>
            <Input id="nationality" name="nationality" required value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="country_of_residence">Country of residence *</Label>
            <Select
              id="country_of_residence"
              name="country_of_residence"
              required
              value={form.country_of_residence}
              onChange={(e) => setForm({ ...form, country_of_residence: e.target.value })}
            >
              <option value="">Select a country</option>
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>{country}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="city">City</Label>
            <Input id="city" name="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="website">Website</Label>
            <Input id="website" name="website" type="url" placeholder="https://" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="instagram">Instagram *</Label>
            <Input id="instagram" name="instagram" required placeholder="@handle" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
          </div>
        </div>

        <div>
          <Label htmlFor="bio">Bio * — {BIO_MIN_WORDS}–{BIO_MAX_WORDS} words</Label>
          <Textarea id="bio" name="bio" rows={5} required value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <p className={`text-xs mt-1 ${bioWords > BIO_MAX_WORDS || (bioWords > 0 && bioWords < BIO_MIN_WORDS) ? 'text-red-600' : 'text-ink-500'}`}>
            {bioWords} / {BIO_MAX_WORDS} words
          </p>
        </div>

        <div>
          <Label htmlFor="photo">Profile photo</Label>
          <p className="text-xs text-ink-500 mb-1">{ARTIST_IMAGE_HINT}</p>
          <Input
            id="photo"
            name="photo"
            type="file"
            accept={ARTIST_IMAGE_ACCEPT}
            onChange={(e) => {
              const file = e.target.files?.[0] || null
              if (!file) {
                setPhotoName('')
                setPhotoError('')
                return
              }
              const imageError = artistImageError(file, 'Profile photo')
              if (imageError) {
                e.target.value = ''
                setPhotoName('')
                setPhotoError(imageError)
                return
              }
              setPhotoName(file.name)
              setPhotoError('')
            }}
          />
          {photoName && <p className="text-xs text-ink-500 mt-1">{photoName}</p>}
          {photoError && <p className="text-xs text-red-600 mt-1">{photoError}</p>}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="open_collab"
              checked={form.open_to_collaboration}
              onChange={(e) => setForm({ ...form, open_to_collaboration: e.target.checked })}
              className="w-4 h-4 accent-gold-500"
            />
            <Label htmlFor="open_collab" className="mb-0 flex items-center gap-1">
              <Users size={14} className="text-green-600" />
              Open to collaboration
            </Label>
          </div>
          <p className="text-xs text-ink-500 mt-1.5">{OPEN_TO_COLLABORATION_HELP}</p>
        </div>

        <div className="pt-2 border-t border-ink-200 space-y-4">
          <div>
            <h2 className="font-serif text-xl text-ink-900">Artworks</h2>
            <p className="text-sm text-ink-500 mt-1">
              Upload at least {MIN_ARTWORKS} works. Each artwork needs an image, medium, and dimensions. Title, year, and price are optional.
            </p>
          </div>

          {artworks.map((artwork, index) => (
            <div key={index} className="border border-ink-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-ink-900">Artwork {index + 1}</p>
                {artworks.length > MIN_ARTWORKS && (
                  <button
                    type="button"
                    onClick={() => setArtworks((current) => current.filter((_, i) => i !== index))}
                    className="text-ink-400 hover:text-red-600"
                    title="Remove artwork"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <div>
                <Label htmlFor={`artwork_image_${index}`}>Image *</Label>
                <p className="text-xs text-ink-500 mb-1">{ARTIST_IMAGE_HINT}</p>
                <Input
                  id={`artwork_image_${index}`}
                  type="file"
                  accept={ARTIST_IMAGE_ACCEPT}
                  required
                  onChange={(e) => chooseArtworkImage(index, e.target.files?.[0] || null, e.target)}
                />
                {artwork.imageError && <p className="text-xs text-red-600 mt-1">{artwork.imageError}</p>}
              </div>
              <div>
                <Label htmlFor={`artwork_title_${index}`}>Title</Label>
                <Input
                  id={`artwork_title_${index}`}
                  value={artwork.title}
                  onChange={(e) => updateArtwork(index, { title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor={`artwork_year_${index}`}>Year</Label>
                  <Input
                    id={`artwork_year_${index}`}
                    inputMode="numeric"
                    value={artwork.year}
                    onChange={(e) => updateArtwork(index, { year: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor={`artwork_medium_${index}`}>Medium *</Label>
                  <Input
                    id={`artwork_medium_${index}`}
                    required
                    value={artwork.medium}
                    onChange={(e) => updateArtwork(index, { medium: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor={`artwork_dimensions_${index}`}>Dimensions *</Label>
                  <Input
                    id={`artwork_dimensions_${index}`}
                    required
                    placeholder="e.g. 80 × 60 cm"
                    value={artwork.dimensions}
                    onChange={(e) => updateArtwork(index, { dimensions: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor={`artwork_price_${index}`}>Price</Label>
                  <div className="flex gap-2">
                    <Input
                      id={`artwork_price_${index}`}
                      inputMode="decimal"
                      placeholder="e.g. 5000"
                      value={artwork.price}
                      onChange={(e) => updateArtwork(index, { price: e.target.value })}
                    />
                    <Select
                      aria-label={`Artwork ${index + 1} currency`}
                      value={artwork.currency}
                      onChange={(e) => updateArtwork(index, { currency: e.target.value === 'USD' ? 'USD' : 'AED' })}
                      className="w-24 shrink-0"
                    >
                      <option value="AED">AED</option>
                      <option value="USD">USD</option>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={() => setArtworks((current) => [...current, emptyArtwork()])}
          >
            <Plus size={14} /> Add another artwork
          </Button>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>
        )}

        <Button type="submit" variant="gold" className="w-full" disabled={loading}>
          {loading ? 'Submitting...' : 'Create your artist profile'}
        </Button>
      </form>
    </div>
  )
}

export function ArtistJoinHeader() {
  return (
    <div className="text-center mb-8">
      <div className="flex items-center justify-center mb-4">
        <Logo variant="mark" />
      </div>
      <p className="type-eyebrow text-primary mb-3">Artists</p>
      <h1 className="font-serif text-3xl text-ink-900">Create your artist profile</h1>
      <p className="text-ink-500 text-sm mt-2 max-w-md mx-auto">
        Sign up to be listed on Art Radar. Include at least 5 artworks. New profiles are reviewed before they appear publicly.
      </p>
    </div>
  )
}
