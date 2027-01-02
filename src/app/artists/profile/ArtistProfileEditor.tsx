'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Label, Select } from '@/components/ui/Input'
import { COUNTRIES } from '@/lib/artists/countries'
import { Badge } from '@/components/ui/Badge'
import { getPlaceholderImage } from '@/lib/utils'
import { ArtistArtworksEditor } from './ArtistArtworksEditor'
import { OPEN_TO_COLLABORATION_HELP } from '@/lib/artists/collaboration-copy'
import {
  ARTIST_IMAGE_ACCEPT,
  ARTIST_IMAGE_HINT,
  BIO_MAX_WORDS,
  BIO_MIN_WORDS,
  artistImageError,
  bioToEditorText,
  bioValidationError,
  countBioWords,
  profileFieldsError,
} from '@/lib/artists/validation'
import type { Artist, ArtistArtwork } from '@/types'

export function ArtistProfileEditor({ artist, artworks }: { artist: Artist; artworks: ArtistArtwork[] }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    name: artist.name || '',
    bio: bioToEditorText(artist.bio),
    nationality: artist.nationality || '',
    city: artist.city || '',
    country_of_residence: artist.country_of_residence || '',
    website: artist.website || '',
    instagram: artist.instagram || '',
    open_to_collaboration: artist.open_to_collaboration,
  })

  const pending = artist.approval_status === 'pending'
  const rejected = artist.approval_status === 'rejected'
  const imageSrc = artist.profile_image_url || getPlaceholderImage('artist', artist.slug)
  const bioWords = countBioWords(form.bio)

  async function saveProfile() {
    const bioError = bioValidationError(form.bio)
    if (bioError) {
      setMessage(`Error: ${bioError}`)
      return
    }
    const profileError = profileFieldsError(form)
    if (profileError) {
      setMessage(`Error: ${profileError}`)
      return
    }
    setSaving(true)
    setMessage('')
    const res = await fetch('/api/artists/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const payload = await res.json()
    setSaving(false)
    setMessage(res.ok ? 'Profile saved.' : `Error: ${payload.error || 'Could not save profile'}`)
    if (res.ok) router.refresh()
  }

  async function uploadPhoto(file: File) {
    const imageError = artistImageError(file, 'Profile photo')
    if (imageError) {
      setMessage(`Error: ${imageError}`)
      return
    }
    setUploading(true)
    setMessage('')
    const data = new FormData()
    data.set('file', file)
    const res = await fetch('/api/artists/upload', { method: 'POST', body: data })
    const payload = await res.json()
    setUploading(false)
    setMessage(res.ok ? 'Photo updated.' : `Error: ${payload.error || 'Upload failed'}`)
    if (res.ok) router.refresh()
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="type-eyebrow text-primary mb-2">Artists</p>
          <h1 className="font-serif text-3xl text-ink-900">Your artist profile</h1>
          <p className="text-ink-500 text-sm mt-1">Update the details shown on Art Radar.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {pending && <Badge variant="gold">Pending review</Badge>}
          {rejected && <Badge>Not approved</Badge>}
          {artist.approval_status === 'approved' && <Badge variant="verified">Published</Badge>}
        </div>
      </div>

      {pending && (
        <div className="mb-4 px-4 py-3 rounded border border-gold-200 bg-gold-50 text-sm text-ink-700">
          Your profile is waiting for admin approval. It will not appear on the Artists page until it is approved.
        </div>
      )}
      {rejected && (
        <div className="mb-4 px-4 py-3 rounded border border-red-200 bg-red-50 text-sm text-red-700">
          This profile was not approved. You can still edit it and contact Art Radar if you have questions.
        </div>
      )}

      {message && (
        <div className={`mb-4 px-4 py-2 rounded text-sm ${message.startsWith('Error') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
          {message}
        </div>
      )}

      <div className="bg-card border border-ink-200 rounded-lg p-5 mb-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-ink-100 shrink-0">
            <Image src={imageSrc} alt={artist.name} fill className="object-cover object-top" sizes="80px" />
          </div>
          <div>
            <Label htmlFor="photo">Profile photo</Label>
            <p className="text-xs text-ink-500 mb-1">{ARTIST_IMAGE_HINT}</p>
            <Input
              id="photo"
              type="file"
              accept={ARTIST_IMAGE_ACCEPT}
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const imageError = artistImageError(file, 'Profile photo')
                if (imageError) {
                  e.target.value = ''
                  setMessage(`Error: ${imageError}`)
                  return
                }
                void uploadPhoto(file)
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="nationality">Nationality *</Label>
            <Input id="nationality" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="country_of_residence">Country of residence *</Label>
            <Select
              id="country_of_residence"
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
            <Input id="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="website">Website</Label>
            <Input id="website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="instagram">Instagram *</Label>
            <Input id="instagram" placeholder="@handle" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
          </div>
        </div>

        <div>
          <Label htmlFor="bio">Bio * — {BIO_MIN_WORDS}–{BIO_MAX_WORDS} words</Label>
          <Textarea id="bio" rows={5} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <p className={`text-xs mt-1 ${bioWords > BIO_MAX_WORDS || (bioWords > 0 && bioWords < BIO_MIN_WORDS) ? 'text-red-600' : 'text-ink-500'}`}>
            {bioWords} / {BIO_MAX_WORDS} words
          </p>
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

        <div className="flex flex-wrap gap-2">
          <Button onClick={saveProfile} disabled={saving} variant="gold">
            {saving ? 'Saving...' : 'Save profile'}
          </Button>
          <form action="/api/artists/signout" method="post">
            <Button type="submit" variant="outline">Sign out</Button>
          </form>
        </div>
      </div>

      <ArtistArtworksEditor artworks={artworks} />
    </div>
  )
}
