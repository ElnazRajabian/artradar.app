'use client'

import { Heart, RotateCcw, Share2, X } from 'lucide-react'

export function TasteActionButtons({
  onSkip,
  onLike,
  disabled,
}: {
  onSkip: () => void
  onLike: () => void
  disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-center gap-6">
      <button
        type="button"
        onClick={onSkip}
        disabled={disabled}
        aria-label="Skip this artwork"
        className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#2A2420] text-[#2A2420] disabled:opacity-40"
      >
        <X size={28} />
      </button>
      <button
        type="button"
        onClick={onLike}
        disabled={disabled}
        aria-label="Like this artwork"
        className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F34B21] text-[#ECE3D5] disabled:opacity-40"
      >
        <Heart size={28} />
      </button>
    </div>
  )
}

export function TasteResultsActions({
  onShare,
  onRestart,
}: {
  onShare: () => void
  onRestart: () => void
}) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <button
        type="button"
        onClick={onShare}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#F34B21] px-6 text-[#ECE3D5] font-medium"
      >
        <Share2 size={18} /> Share my taste
      </button>
      <button
        type="button"
        onClick={onRestart}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#2A2420]/25 px-6 font-medium"
      >
        <RotateCcw size={18} /> Start again
      </button>
    </div>
  )
}
