'use client'

import Link from 'next/link'
import type { TasteProfile } from '@/lib/taste/types'
import { TasteResultsActions } from './TasteActions'

export function TasteResults({
  profile,
  shareNote,
  sampleCollection = false,
  onShare,
  onRestart,
}: {
  profile: TasteProfile
  shareNote: string | null
  sampleCollection?: boolean
  onShare: () => void
  onRestart: () => void
}) {
  const grouped = profile.likedArtworks.reduce<Record<string, typeof profile.likedArtworks>>((acc, artwork) => {
    const key = artwork.artistId
    acc[key] = acc[key] ? [...acc[key], artwork] : [artwork]
    return acc
  }, {})

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      <p className="text-xs uppercase tracking-[0.16em] text-[#F34B21] font-semibold mb-3">Your art taste</p>
      <h1 className="taste-heading text-4xl sm:text-5xl leading-tight mb-4">What stayed with you</h1>
      <p className="text-base leading-relaxed text-[#2A2420]/85 mb-3">{profile.summary}</p>
      {sampleCollection && (
        <p className="text-sm text-[#2A2420]/75 mb-6">
          Sample collection. Art Radar artists&rsquo; works are coming soon. Sample works link to their museum source, not an Art Radar profile.
        </p>
      )}

      {(profile.topStyles.length > 0 || profile.topMediums.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {profile.topStyles.length > 0 && (
            <section className="rounded-2xl border border-[#2A2420]/15 p-4">
              <h2 className="taste-heading text-xl mb-3">Top styles</h2>
              <ul className="space-y-2">
                {profile.topStyles.map((style) => (
                  <li key={style.id} className="flex justify-between text-sm">
                    <span>{style.label}</span>
                    <span>{style.count}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {profile.topMediums.length > 0 && (
            <section className="rounded-2xl border border-[#2A2420]/15 p-4">
              <h2 className="taste-heading text-xl mb-3">Top mediums</h2>
              <ul className="space-y-2">
                {profile.topMediums.map((medium) => (
                  <li key={medium.id} className="flex justify-between text-sm">
                    <span>{medium.label}</span>
                    <span>{medium.count}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {profile.likedArtworks.length === 0 ? (
        <p className="mb-8 text-[#2A2420]/80">No likes saved yet. Start again and keep the works that speak to you.</p>
      ) : (
        <div className="space-y-8 mb-8">
          {Object.values(grouped).map((works) => {
            const artist = works[0]
            return (
              <section key={artist.artistId}>
                <div className="flex items-baseline justify-between gap-3 mb-3">
                  <h2 className="taste-heading text-2xl">{artist.artistName}</h2>
                  {artist.source === 'sample' ? (
                    artist.sourceUrl ? (
                      <a href={artist.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-[#F34B21] underline">
                        Source
                      </a>
                    ) : null
                  ) : artist.artistSlug ? (
                    <Link href={`/artists/${artist.artistSlug}`} className="text-sm text-[#F34B21] underline">
                      Artist profile
                    </Link>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {works.map((artwork) => (
                    <figure key={artwork.id} className="overflow-hidden rounded-2xl border border-[#2A2420]/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={artwork.imageUrl} alt={artwork.title} className="aspect-[4/3] w-full object-cover" />
                      <figcaption className="p-3">
                        <p className="font-medium leading-snug">{artwork.title}</p>
                        <p className="text-sm text-[#2A2420]/70">
                          {[artwork.year, artwork.medium].filter(Boolean).join(' · ')}
                        </p>
                        {artwork.source === 'sample' && (
                          <p className="text-xs text-[#2A2420]/60 mt-1">
                            {artwork.credit} · {artwork.license}
                            {artwork.sourceUrl ? (
                              <>
                                {' · '}
                                <a href={artwork.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                                  View source
                                </a>
                              </>
                            ) : null}
                          </p>
                        )}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}

      <TasteResultsActions onShare={onShare} onRestart={onRestart} />
      {shareNote && <p className="mt-3 text-sm">{shareNote}</p>}
      <p className="mt-6 text-sm text-[#2A2420]/70">
        Saved on this device so later Art Radar features can read the same taste profile.
      </p>
    </div>
  )
}
