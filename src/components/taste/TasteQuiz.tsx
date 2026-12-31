'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useTasteProfile } from '@/hooks/useTasteProfile'
import { buildTasteProfile } from '@/lib/taste/profile'
import { stylesPresentInArtworks } from '@/lib/taste/styles'
import type { TasteArtwork, TasteStyleId } from '@/lib/taste/types'
import { TasteSwipeDeck } from './TasteSwipeDeck'
import { TasteResults } from './TasteResults'

type Step = 'welcome' | 'styles' | 'swipe' | 'results'

export function TasteQuiz({
  artworks,
  illustrations,
  sampleCollection = false,
}: {
  artworks: TasteArtwork[]
  illustrations: Partial<Record<TasteStyleId, TasteArtwork>>
  sampleCollection?: boolean
}) {
  const { profile, ready, save, reset } = useTasteProfile()
  const [step, setStep] = useState<Step>('welcome')
  const [selectedStyleIds, setSelectedStyleIds] = useState<TasteStyleId[]>([])
  const [shareNote, setShareNote] = useState<string | null>(null)

  const availableStyles = useMemo(() => stylesPresentInArtworks(artworks), [artworks])

  const deck = useMemo(() => {
    if (selectedStyleIds.length === 0) return artworks
    const filtered = artworks.filter((artwork) =>
      (artwork.styleIds?.length ? artwork.styleIds : [artwork.styleId]).some((styleId) =>
        selectedStyleIds.includes(styleId)
      )
    )
    return filtered.length > 0 ? filtered : artworks
  }, [artworks, selectedStyleIds])

  useEffect(() => {
    if (!ready) return
    if (profile?.completedAt) setStep('results')
  }, [ready, profile?.completedAt])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [step])

  const startOver = () => {
    reset()
    setSelectedStyleIds([])
    setShareNote(null)
    setStep(artworks.length > 0 ? 'styles' : 'welcome')
  }

  const finish = (nextLiked: TasteArtwork[], nextSkipped: string[]) => {
    const nextProfile = buildTasteProfile({
      selectedStyleIds,
      likedArtworks: nextLiked,
      skippedArtworkIds: nextSkipped,
      completed: true,
    })
    save(nextProfile)
    setStep('results')
  }

  const shareResults = async () => {
    const text = profile?.summary || 'I just found my art taste on Art Radar.'
    const url = typeof window !== 'undefined' ? `${window.location.origin}/taste` : '/taste'
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My art taste on Art Radar', text, url })
        return
      }
      await navigator.clipboard.writeText(`${text} ${url}`)
      setShareNote('Copied a short note you can paste anywhere.')
    } catch {
      setShareNote('Sharing was cancelled.')
    }
  }

  if (!ready) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="taste-heading text-2xl">Finding your radar…</p>
      </div>
    )
  }

  if (artworks.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 sm:py-16 text-center">
        <p className="text-xs uppercase tracking-[0.16em] text-[#F34B21] font-semibold mb-3">Find your art taste</p>
        <h1 className="taste-heading text-4xl sm:text-5xl leading-tight mb-4">Artworks are being added</h1>
        <p className="text-base leading-relaxed text-[#2A2420]/80 mb-8">
          Find your taste will open once approved Art Radar artists have published enough artworks. Portraits are not used. Keep art on your radar.
        </p>
        <Link
          href="/artists"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#F34B21] px-6 text-[#ECE3D5] font-medium"
        >
          Meet the artists
        </Link>
      </div>
    )
  }

  if (step === 'results' && profile) {
    return (
        <TasteResults
        profile={profile}
        shareNote={shareNote}
        sampleCollection={sampleCollection}
        onShare={shareResults}
        onRestart={startOver}
      />
    )
  }

  if (step === 'swipe') {
    return (
        <TasteSwipeDeck
        artworks={deck}
        sampleCollection={sampleCollection}
        onComplete={finish}
        onBack={() => setStep('styles')}
      />
    )
  }

  if (step === 'styles') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <p className="text-xs uppercase tracking-[0.16em] text-[#F34B21] font-semibold mb-3">Step 1 of 2</p>
        <h1 className="taste-heading text-4xl sm:text-5xl leading-tight mb-3">Which kinds of work pull you in?</h1>
        {sampleCollection && (
          <p className="text-sm text-[#2A2420]/80 mb-3">
            <span className="inline-flex rounded-full border border-[#2A2420]/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">Sample collection</span>
            {' '}Art Radar artists&rsquo; works are coming soon.
          </p>
        )}
        <p className="text-base leading-relaxed text-[#2A2420]/80 mb-6">
          Pick one or more. Styles come from the artwork&rsquo;s own medium or type.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {availableStyles.map((style) => {
            const selected = selectedStyleIds.includes(style.id)
            const illustration = illustrations[style.id]
            return (
              <button
                key={style.id}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  setSelectedStyleIds((current) =>
                    current.includes(style.id)
                      ? current.filter((id) => id !== style.id)
                      : [...current, style.id]
                  )
                }
                className={`text-left overflow-hidden rounded-2xl border-2 transition-transform ${
                  selected ? 'border-[#F34B21] scale-[0.99]' : 'border-[#2A2420]/15'
                }`}
              >
                <div className="relative aspect-[4/3] bg-[#2A2420]/10">
                  {illustration ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={illustration.imageUrl}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-[#2A2420]/35" />
                  <span className="absolute left-3 bottom-3 right-3 taste-heading text-xl text-[#ECE3D5]">
                    {style.label}
                  </span>
                </div>
                <p className="px-3 py-2 text-sm leading-snug text-[#2A2420]/80">{style.description}</p>
              </button>
            )
          })}
        </div>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={selectedStyleIds.length === 0}
            onClick={() => setStep('swipe')}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#F34B21] px-6 text-[#ECE3D5] font-medium disabled:opacity-40"
          >
            Show me the works
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedStyleIds(availableStyles.map((style) => style.id))
              setStep('swipe')
            }}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#2A2420]/25 px-6 font-medium"
          >
            Surprise me with everything
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12 sm:py-16">
      <p className="text-xs uppercase tracking-[0.16em] text-[#F34B21] font-semibold mb-3">Art Radar</p>
      <h1 className="taste-heading text-4xl sm:text-5xl leading-tight mb-4">Find your art taste</h1>
      <p className="text-base leading-relaxed text-[#2A2420]/80 mb-4">
        A short, friendly swipe through artworks. Like what stays with you. Skip what does not. No account needed.
      </p>
      <p className="text-base leading-relaxed text-[#2A2420]/80 mb-8">
        {sampleCollection
          ? 'This round uses a sample collection of open-access artworks. Art Radar artists’ works are coming soon.'
          : 'Art Radar is your personal art companion — a place to discover artists, keep a living taste profile, and keep art on your radar.'}
      </p>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setStep('styles')}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#F34B21] px-6 text-[#ECE3D5] font-medium"
        >
          Start the quiz
        </button>
        {profile?.completedAt && (
          <button
            type="button"
            onClick={() => setStep('results')}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#2A2420]/25 px-6 font-medium"
          >
            See my saved results
          </button>
        )}
      </div>
      <p className="mt-8 text-sm text-[#2A2420]/70">
        Swipe, tap, or use the arrow keys. Your likes stay on this device.
      </p>
    </div>
  )
}
