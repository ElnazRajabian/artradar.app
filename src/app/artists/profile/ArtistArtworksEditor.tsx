'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Label, Select } from '@/components/ui/Input'
import { MIN_ARTWORKS, artworkDisplayTitle, artworkMetaLine, parseOptionalPrice } from '@/lib/artists/artworks'
import { ARTIST_IMAGE_ACCEPT, ARTIST_IMAGE_HINT, artistImageError } from '@/lib/artists/validation'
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
    price: '',
    currency: 'AED' as 'AED' | 'USD',
    file: null as File | null,
  })

  function chooseDraftImage(file: File | null, input: HTMLInputElement) {
    if (!file) {
      setDraft({ ...draft, file: null })
      return
    }
    const imageError = artistImageError(file, 'Artwork image')
    if (imageError) {
      input.value = ''
      setDraft({ ...draft, file: null })
      setMessage(`Error: ${imageError}`)
      return
    }
    setMessage('')
    setDraft({ ...draft, file })
  }

  async function addArtwork() {
    if (!draft.file) {
      setMessage('Error: Each artwork needs an image.')
      return
    }
    const imageError = artistImageError(draft.file, 'Artwork image')
    if (imageError) {
      setMessage(`Error: ${imageError}`)
      return
    }
    if (!draft.medium.trim() || !draft.dimensions.trim()) {
      setMessage('Error: Each artwork needs a medium and dimensions.')
      return
    }
    const priceResult = parseOptionalPrice(draft.price, draft.currency)
    if (priceResult.error) {
      setMessage(`Error: ${priceResult.error}`)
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
    data.set('price', draft.price.trim())
    data.set('price_currency', draft.currency)
    const res = await fetch('/api/artists/artworks', { method: 'POST', body: data })
    const payload = await res.json()
    setSaving(false)
    if (!res.ok) {
      setMessage(`Error: ${payload.error || 'Could not add artwork'}`)
      return
    }
    setShowAdd(false)
    setDraft({ title: '', year: '', medium: '', dimensions: '', price: '', currency: 'AED', file: null })
    setMessage('Artwork added.')
    router.refresh()
  }

  async function saveArtwork(artwork: ArtistArtwork, file: File | null, price: string, currency: string) {
    if (!artwork.medium?.trim() || !artwork.dimensions?.trim()) {
      setMessage('Error: Each artwork needs a medium and dimensions.')
      return
    }
    const priceResult = parseOptionalPrice(price, currency)
    if (priceResult.error) {
      setMessage(`Error: ${priceResult.error}`)
      return
    }
    if (file) {
      const imageError = artistImageError(file, 'Artwork image')
      if (imageError) {
        setMessage(`Error: ${imageError}`)
        return
      }
    }
    setSaving(true)
    setMessage('')
    const data = new FormData()
    data.set('id', artwork.id)
    data.set('title', artwork.title)
    data.set('year', artwork.year ? String(artwork.year) : '')
    data.set('medium', artwork.medium || '')
    data.set('dimensions', artwork.dimensions || '')
    data.set('price', price.trim())
    data.set('price_currency', currency)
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
            <p className="text-xs text-ink-500 mb-1">{ARTIST_IMAGE_HINT}</p>
            <Input type="file" accept={ARTIST_IMAGE_ACCEPT} onChange={(e) => chooseDraftImage(e.target.files?.[0] || null, e.target)} />
          </div>
          <div>
            <Label>Title</Label>
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Year</Label>
              <Input value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} />
            </div>
            <div>
              <Label>Medium *</Label>
              <Input value={draft.medium} onChange={(e) => setDraft({ ...draft, medium: e.target.value })} />
            </div>
            <div>
              <Label>Dimensions *</Label>
              <Input placeholder="e.g. 80 × 60 cm" value={draft.dimensions} onChange={(e) => setDraft({ ...draft, dimensions: e.target.value })} />
            </div>
            <div>
              <Label>Price</Label>
              <div className="flex gap-2">
                <Input inputMode="decimal" placeholder="e.g. 5000" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
                <Select
                  aria-label="Currency"
                  value={draft.currency}
                  onChange={(e) => setDraft({ ...draft, currency: e.target.value === 'USD' ? 'USD' : 'AED' })}
                  className="w-24 shrink-0"
                >
                  <option value="AED">AED</option>
                  <option value="USD">USD</option>
                </Select>
              </div>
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
            onImageError={(error) => setMessage(`Error: ${error}`)}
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
  onImageError,
}: {
  artwork: ArtistArtwork
  editing: boolean
  canDelete: boolean
  saving: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: (artwork: ArtistArtwork, file: File | null, price: string, currency: string) => Promise<void>
  onDelete: () => void
  onImageError: (error: string) => void
}) {
  const [form, setForm] = useState(artwork)
  const [price, setPrice] = useState(artwork.price != null ? String(artwork.price) : '')
  const [currency, setCurrency] = useState<'AED' | 'USD'>(artwork.price_currency === 'USD' ? 'USD' : 'AED')
  const [file, setFile] = useState<File | null>(null)
  const title = artworkDisplayTitle(artwork.title)

  return (
    <div className="border border-ink-200 rounded-lg p-3">
      <div className="flex gap-3">
        <div className="relative w-20 h-20 rounded overflow-hidden bg-ink-100 shrink-0">
          <Image src={artwork.image_url} alt={title} fill className="object-cover" sizes="80px" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-ink-900">{title}</p>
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
            <p className="text-xs text-ink-500 mb-1">{ARTIST_IMAGE_HINT}</p>
            <Input
              type="file"
              accept={ARTIST_IMAGE_ACCEPT}
              onChange={(e) => {
                const next = e.target.files?.[0] || null
                if (!next) {
                  setFile(null)
                  return
                }
                const imageError = artistImageError(next, 'Artwork image')
                if (imageError) {
                  e.target.value = ''
                  setFile(null)
                  onImageError(imageError)
                  return
                }
                setFile(next)
              }}
            />
          </div>
          <div>
            <Label>Title</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Year</Label>
              <Input
                value={form.year ?? ''}
                onChange={(e) => setForm({ ...form, year: e.target.value ? Number.parseInt(e.target.value, 10) || null : null })}
              />
            </div>
            <div>
              <Label>Medium *</Label>
              <Input value={form.medium || ''} onChange={(e) => setForm({ ...form, medium: e.target.value })} />
            </div>
            <div>
              <Label>Dimensions *</Label>
              <Input
                placeholder="e.g. 80 × 60 cm"
                value={form.dimensions || ''}
                onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
              />
            </div>
            <div>
              <Label>Price</Label>
              <div className="flex gap-2">
                <Input inputMode="decimal" placeholder="e.g. 5000" value={price} onChange={(e) => setPrice(e.target.value)} />
                <Select
                  aria-label="Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value === 'USD' ? 'USD' : 'AED')}
                  className="w-24 shrink-0"
                >
                  <option value="AED">AED</option>
                  <option value="USD">USD</option>
                </Select>
              </div>
            </div>
          </div>
          <Button type="button" variant="gold" size="sm" disabled={saving} onClick={() => void onSave(form, file, price, currency)}>
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      )}
    </div>
  )
}
