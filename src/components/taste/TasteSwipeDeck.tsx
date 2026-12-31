'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { TasteArtwork } from '@/lib/taste/types'
import { TasteActionButtons } from './TasteActions'

const SWIPE_THRESHOLD = 80

export function TasteSwipeDeck({
  artworks,
  sampleCollection = false,
  onComplete,
  onBack,
}: {
  artworks: TasteArtwork[]
  sampleCollection?: boolean
  onComplete: (liked: TasteArtwork[], skippedIds: string[]) => void
  onBack: () => void
}) {
  const [index, setIndex] = useState(0)
  const [liked, setLiked] = useState<TasteArtwork[]>([])
  const [skippedIds, setSkippedIds] = useState<string[]>([])
  const [dx, setDx] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [leaving, setLeaving] = useState<'left' | 'right' | null>(null)
  const startX = useRef(0)
  const reduceMotion = useRef(false)

  const current = artworks[index]
  const next = artworks[index + 1]

  useEffect(() => {
    reduceMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  const advance = useCallback(
    (direction: 'left' | 'right') => {
      if (!current || leaving) return
      const nextLiked = direction === 'right' ? [...liked, current] : liked
      const nextSkipped = direction === 'left' ? [...skippedIds, current.id] : skippedIds
      setLiked(nextLiked)
      setSkippedIds(nextSkipped)

      const finishOrNext = () => {
        if (index + 1 >= artworks.length) {
          onComplete(nextLiked, nextSkipped)
          return
        }
        setIndex((value) => value + 1)
        setDx(0)
        setLeaving(null)
      }

      if (reduceMotion.current) {
        finishOrNext()
        return
      }

      setLeaving(direction)
      window.setTimeout(finishOrNext, 220)
    },
    [artworks.length, current, index, leaving, liked, onComplete, skippedIds]
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        advance('right')
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        advance('left')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance])

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (leaving) return
    event.currentTarget.setPointerCapture(event.pointerId)
    startX.current = event.clientX
    setDragging(true)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || leaving) return
    setDx(event.clientX - startX.current)
  }

  const onPointerUp = () => {
    if (!dragging || leaving) return
    setDragging(false)
    if (dx > SWIPE_THRESHOLD) advance('right')
    else if (dx < -SWIPE_THRESHOLD) advance('left')
    else setDx(0)
  }

  if (!current) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p>No works in this set yet.</p>
        <button type="button" onClick={onBack} className="mt-4 underline">
          Pick styles again
        </button>
      </div>
    )
  }

  const rotate = Math.max(-12, Math.min(12, dx / 18))
  const likeOpacity = Math.max(0, Math.min(1, dx / 90))
  const skipOpacity = Math.max(0, Math.min(1, -dx / 90))
  const leaveX = leaving === 'right' ? 420 : leaving === 'left' ? -420 : dx

  return (
    <div className="max-w-lg mx-auto px-4 py-6 sm:py-10">
      <div className="flex items-center justify-between mb-4">
        <button type="button" onClick={onBack} className="text-sm underline">
          Styles
        </button>
        <p className="text-sm" aria-live="polite">
          {index + 1} of {artworks.length}
        </p>
      </div>
      <p className="text-xs uppercase tracking-[0.16em] text-[#F34B21] font-semibold mb-2">Step 2 of 2</p>
      {sampleCollection && (
        <p className="text-xs uppercase tracking-wide text-[#2A2420]/70 mb-2">Sample collection · Art Radar artists&rsquo; works are coming soon</p>
      )}
      <h1 className="taste-heading text-3xl mb-4">Does this work stay with you?</h1>

      <div className="relative mx-auto h-[min(62dvh,520px)] w-full touch-none select-none">
        {next && (
          <article className="absolute inset-x-3 top-3 bottom-0 rounded-3xl overflow-hidden bg-[#2A2420]/10 border border-[#2A2420]/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={next.imageUrl} alt="" className="h-full w-full object-cover opacity-70" />
          </article>
        )}
        <article
          className="absolute inset-0 rounded-3xl overflow-hidden bg-[#ECE3D5] border border-[#2A2420]/15 shadow-[0_12px_40px_-20px_#2A2420]"
          style={{
            transform: `translateX(${leaveX}px) rotate(${leaving ? (leaving === 'right' ? 16 : -16) : rotate}deg)`,
            transition: dragging ? 'none' : 'transform 220ms ease',
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="group"
          aria-roledescription="artwork card"
          aria-label={`${current.title} by ${current.artistName}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.imageUrl}
            alt={`${current.title} by ${current.artistName}`}
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2A2420] to-transparent p-5 pt-16 text-[#ECE3D5]">
            <h2 className="taste-heading text-2xl leading-tight">{current.title}</h2>
            {current.title !== current.artistName && (
              <p className="text-sm mt-1">{current.artistName}</p>
            )}
            <p className="text-sm opacity-80">
              {[
                current.year,
                current.medium,
                current.medium && current.styleLabel.toLowerCase() === current.medium.toLowerCase()
                  ? null
                  : current.styleLabel,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <span
            className="absolute top-5 left-5 rounded-full border-2 border-[#ECE3D5] px-3 py-1 text-sm font-semibold text-[#ECE3D5]"
            style={{ opacity: skipOpacity }}
          >
            Skip
          </span>
          <span
            className="absolute top-5 right-5 rounded-full bg-[#F34B21] px-3 py-1 text-sm font-semibold text-[#ECE3D5]"
            style={{ opacity: likeOpacity }}
          >
            Like
          </span>
        </article>
      </div>

      <div className="mt-6">
        <TasteActionButtons
          onSkip={() => advance('left')}
          onLike={() => advance('right')}
          disabled={Boolean(leaving)}
        />
        <p className="mt-4 text-center text-sm text-[#2A2420]/70">
          Swipe, drag, tap a button, or use the left and right arrow keys.
        </p>
      </div>
    </div>
  )
}
