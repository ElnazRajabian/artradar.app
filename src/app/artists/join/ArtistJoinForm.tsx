'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Label } from '@/components/ui/Input'
import { Logo } from '@/components/brand/Logo'

export function ArtistJoinForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [photoName, setPhotoName] = useState('')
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const data = new FormData(e.currentTarget)
    data.set('open_to_collaboration', form.open_to_collaboration ? 'true' : 'false')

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
        Sign up to be listed on Art Radar. New profiles are reviewed before they appear publicly.
      </p>
    </div>
  )
}
