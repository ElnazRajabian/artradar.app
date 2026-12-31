'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Label } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { getPlaceholderImage } from '@/lib/utils'
import { ArtistArtworksEditor } from './ArtistArtworksEditor'
import type { Artist, ArtistArtwork } from '@/types'

export function ArtistProfileEditor({ artist, artworks }: { artist: Artist; artworks: ArtistArtwork[] }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    name: artist.name || '',
    bio: artist.bio || '',
    nationality: artist.nationality || '',
    city: artist.city || '',
    website: artist.website || '',
    instagram: artist.instagram || '',
    open_to_collaboration: artist.open_to_collaboration,
  })

  const pending = artist.approval_status === 'pending'
  const rejected = artist.approval_status === 'rejected'
  const imageSrc = artist.profile_image_url || getPlaceholderImage('artist', artist.slug)

  async function saveProfile() {
    setSaving(true)
    setMessage('')
    const supabase = createClient()
    const { error } = await supabase
      .from('artists')
      .update({
        name: form.name,
        bio: form.bio,
        nationality: form.nationality,
        city: form.city,
        website: form.website,
        instagram: form.instagram,
        open_to_collaboration: form.open_to_collaboration,
      })
      .eq('id', artist.id)
    setSaving(false)
    setMessage(error ? `Error: ${error.message}` : 'Profile saved.')
    if (!error) router.refresh()
  }

  async function uploadPhoto(file: File) {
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
            <Input
              id="photo"
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void uploadPhoto(file)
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
            <Label htmlFor="nationality">Nationality</Label>
            <Input id="nationality" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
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
            <Label htmlFor="instagram">Instagram</Label>
            <Input id="instagram" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
          </div>
        </div>

        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" rows={5} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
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
