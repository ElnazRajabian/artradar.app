'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Label } from '@/components/ui/Input'
import { Logo } from '@/components/brand/Logo'
import { MIN_ARTWORKS } from '@/lib/artists/artworks'

interface ArtworkDraft {
  title: string
  year: string
  medium: string
  dimensions: string
  file: File | null
}

function emptyArtwork(): ArtworkDraft {
  return { title: '', year: '', medium: '', dimensions: '', file: null }
}

export function ArtistJoinForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [photoName, setPhotoName] = useState('')
  const [artworks, setArtworks] = useState<ArtworkDraft[]>(
    Array.from({ length: MIN_ARTWORKS }, () => emptyArtwork())
  )
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    nationality: '',
    city: '',
    bio: '',
    website: '',
    instagram: '',
    open_to_collaboration: false,
  })

  function updateArtwork(index: number, patch: Partial<ArtworkDraft>) {
    setArtworks((current) => current.map((artwork, i) => (i === index ? { ...artwork, ...patch } : artwork)))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const incomplete = artworks.some((artwork) => !artwork.file || !artwork.title.trim())
    if (artworks.length < MIN_ARTWORKS || incomplete) {
      setLoading(false)
      setError(`Please add at least ${MIN_ARTWORKS} artworks, each with an image and a title.`)
      return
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
            <Label htmlFor="nationality">Nationality</Label>
            <Input id="nationality" name="nationality" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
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
            <Label htmlFor="instagram">Instagram</Label>
            <Input id="instagram" name="instagram" placeholder="@handle" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
          </div>
        </div>

        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" name="bio" rows={5} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>

        <div>
          <Label htmlFor="photo">Profile photo</Label>
          <Input
            id="photo"
            name="photo"
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoName(e.target.files?.[0]?.name || '')}
          />
          {photoName && <p className="text-xs text-ink-500 mt-1">{photoName}</p>}
        </div>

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

        <div className="pt-2 border-t border-ink-200 space-y-4">
          <div>
            <h2 className="font-serif text-xl text-ink-900">Artworks</h2>
            <p className="text-sm text-ink-500 mt-1">
              Upload at least {MIN_ARTWORKS} works. Each artwork needs an image and a title. Year, medium, and dimensions are optional.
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
                <Input
                  id={`artwork_image_${index}`}
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => updateArtwork(index, { file: e.target.files?.[0] || null })}
                />
              </div>
              <div>
                <Label htmlFor={`artwork_title_${index}`}>Title *</Label>
                <Input
                  id={`artwork_title_${index}`}
                  required
                  value={artwork.title}
                  onChange={(e) => updateArtwork(index, { title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  <Label htmlFor={`artwork_medium_${index}`}>Medium</Label>
                  <Input
                    id={`artwork_medium_${index}`}
                    value={artwork.medium}
                    onChange={(e) => updateArtwork(index, { medium: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor={`artwork_dimensions_${index}`}>Dimensions</Label>
                  <Input
                    id={`artwork_dimensions_${index}`}
                    placeholder="e.g. 80 × 60 cm"
                    value={artwork.dimensions}
                    onChange={(e) => updateArtwork(index, { dimensions: e.target.value })}
                  />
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
