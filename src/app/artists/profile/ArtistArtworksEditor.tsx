'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Label } from '@/components/ui/Input'
import { MIN_ARTWORKS, artworkMetaLine } from '@/lib/artists/artworks'
import type { ArtistArtwork } from '@/types'

export function ArtistArtworksEditor({ artworks }: { artworks: ArtistArtwork[] }) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [draft, setDraft] = useState({
    title: '',
    year: '',
    medium: '',
    dimensions: '',
    file: null as File | null,
  })

  async function addArtwork() {
    if (!draft.file || !draft.title.trim()) {
      setMessage('Error: Each artwork needs an image and a title.')
      return
    }
    setSaving(true)
    setMessage('')
    const data = new FormData()
    data.set('image', draft.file)
    data.set('title', draft.title.trim())
    data.set('year', draft.year.trim())
    data.set('medium', draft.medium.trim())
    data.set('dimensions', draft.dimensions.trim())
    const res = await fetch('/api/artists/artworks', { method: 'POST', body: data })
    const payload = await res.json()
    setSaving(false)
    if (!res.ok) {
      setMessage(`Error: ${payload.error || 'Could not add artwork'}`)
      return
    }
    setShowAdd(false)
    setDraft({ title: '', year: '', medium: '', dimensions: '', file: null })
    setMessage('Artwork added.')
    router.refresh()
  }

  async function saveArtwork(artwork: ArtistArtwork, file: File | null) {
    setSaving(true)
    setMessage('')
    const data = new FormData()
    data.set('id', artwork.id)
    data.set('title', artwork.title)
    data.set('year', artwork.year ? String(artwork.year) : '')
    data.set('medium', artwork.medium || '')
    data.set('dimensions', artwork.dimensions || '')
    if (file) data.set('image', file)
    const res = await fetch('/api/artists/artworks', { method: 'PATCH', body: data })
    const payload = await res.json()
    setSaving(false)
    if (!res.ok) {
      setMessage(`Error: ${payload.error || 'Could not save artwork'}`)
      return
    }
    setEditingId(null)
    setMessage('Artwork saved.')
    router.refresh()
  }

  async function removeArtwork(id: string) {
    if (artworks.length <= MIN_ARTWORKS) {
      setMessage(`Error: You must keep at least ${MIN_ARTWORKS} artworks.`)
      return
    }
    setSaving(true)
    setMessage('')
    const res = await fetch(`/api/artists/artworks?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    const payload = await res.json()
    setSaving(false)
    if (!res.ok) {
      setMessage(`Error: ${payload.error || 'Could not remove artwork'}`)
      return
    }
    setMessage('Artwork removed.')
    router.refresh()
  }

  return (
    <div className="bg-card border border-ink-200 rounded-lg p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-medium text-ink-900">Artworks</h2>
          <p className="text-sm text-ink-500 mt-1">
            Keep at least {MIN_ARTWORKS} works on your profile. You can add more at any time.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => setShowAdd((value) => !value)}>
          <Plus size={14} /> Add artwork
        </Button>
      </div>

      {message && (
        <div className={`px-4 py-2 rounded text-sm ${message.startsWith('Error') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
          {message}
        </div>
      )}

      {artworks.length < MIN_ARTWORKS && (
        <p className="text-sm text-ink-600 bg-gold-50 border border-gold-200 rounded px-3 py-2">
          Add {MIN_ARTWORKS - artworks.length} more {MIN_ARTWORKS - artworks.length === 1 ? 'artwork' : 'artworks'} to meet the minimum of {MIN_ARTWORKS}.
        </p>
      )}

      {showAdd && (
        <div className="border border-ink-200 rounded-lg p-4 space-y-3">
          <div>
            <Label>Image *</Label>
            <Input type="file" accept="image/*" onChange={(e) => setDraft({ ...draft, file: e.target.files?.[0] || null })} />
          </div>
          <div>
            <Label>Title *</Label>
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label>Year</Label>
              <Input value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} />
            </div>
            <div>
              <Label>Medium</Label>
              <Input value={draft.medium} onChange={(e) => setDraft({ ...draft, medium: e.target.value })} />
            </div>
            <div>
              <Label>Dimensions</Label>
              <Input value={draft.dimensions} onChange={(e) => setDraft({ ...draft, dimensions: e.target.value })} />
            </div>
          </div>
          <Button type="button" variant="gold" size="sm" disabled={saving} onClick={() => void addArtwork()}>
            {saving ? 'Saving...' : 'Save artwork'}
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {artworks.map((artwork) => (
          <ArtworkRow
            key={artwork.id}
            artwork={artwork}
            editing={editingId === artwork.id}
            canDelete={artworks.length > MIN_ARTWORKS}
            saving={saving}
            onEdit={() => setEditingId(artwork.id)}
            onCancel={() => setEditingId(null)}
            onSave={saveArtwork}
            onDelete={() => void removeArtwork(artwork.id)}
          />
        ))}
      </div>
    </div>
  )
}

function ArtworkRow({
  artwork,
  editing,
  canDelete,
  saving,
  onEdit,
  onCancel,
  onSave,
  onDelete,
}: {
  artwork: ArtistArtwork
  editing: boolean
  canDelete: boolean
  saving: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: (artwork: ArtistArtwork, file: File | null) => Promise<void>
  onDelete: () => void
}) {
  const [form, setForm] = useState(artwork)
  const [file, setFile] = useState<File | null>(null)

  return (
    <div className="border border-ink-200 rounded-lg p-3">
      <div className="flex gap-3">
        <div className="relative w-20 h-20 rounded overflow-hidden bg-ink-100 shrink-0">
          <Image src={artwork.image_url} alt={artwork.title} fill className="object-cover" sizes="80px" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-ink-900">{artwork.title}</p>
          {artworkMetaLine(artwork) && <p className="text-xs text-ink-500 mt-0.5">{artworkMetaLine(artwork)}</p>}
          <div className="flex gap-2 mt-2">
            <Button type="button" variant="outline" size="sm" onClick={editing ? onCancel : onEdit}>
              {editing ? 'Cancel' : 'Edit'}
            </Button>
            <button
              type="button"
              onClick={onDelete}
              disabled={!canDelete || saving}
              className="p-1.5 text-ink-400 hover:text-red-600 disabled:opacity-40"
              title={canDelete ? 'Remove artwork' : `Keep at least ${MIN_ARTWORKS} artworks`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <div className="mt-3 space-y-3">
          <div>
            <Label>Replace image</Label>
            <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
          <div>
            <Label>Title *</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label>Year</Label>
              <Input
                value={form.year ?? ''}
                onChange={(e) => setForm({ ...form, year: e.target.value ? Number.parseInt(e.target.value, 10) || null : null })}
              />
            </div>
            <div>
              <Label>Medium</Label>
              <Input value={form.medium || ''} onChange={(e) => setForm({ ...form, medium: e.target.value })} />
            </div>
            <div>
              <Label>Dimensions</Label>
              <Input value={form.dimensions || ''} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} />
            </div>
          </div>
          <Button type="button" variant="gold" size="sm" disabled={saving} onClick={() => void onSave(form, file)}>
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      )}
    </div>
  )
}
