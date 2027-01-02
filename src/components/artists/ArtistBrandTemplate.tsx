import Image from 'next/image'
import { DM_Sans, League_Spartan } from 'next/font/google'
import { cn } from '@/lib/utils'
import './artist-brand.css'

const leagueSpartan = League_Spartan({
  subsets: ['latin'],
  variable: '--font-artist-spartan',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-artist-dm',
  display: 'swap',
})

const fonts = `${leagueSpartan.variable} ${dmSans.variable}`

/** Branded directory cover. The only visible text is the artist's name. */
export function ArtistCover({ name }: { name: string }) {
  const length = name.trim().length
  const size = length > 40 ? 'is-very-long' : length > 24 ? 'is-long' : ''
  return (
    <div className={cn('artist-brand artist-cover', fonts)} dir="auto">
      <svg className="artist-cover-radar" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
        <g fill="none" stroke="#F34B21" strokeWidth="1.5">
          <circle cx="150" cy="150" r="148" />
          <circle cx="150" cy="150" r="112" />
          <circle cx="150" cy="150" r="76" />
          <circle cx="150" cy="150" r="40" />
        </g>
        <path d="M150 150 L298 150 A148 148 0 0 0 254.65 45.35 Z" fill="#F34B21" />
        <circle cx="150" cy="150" r="7" fill="#2A2420" />
      </svg>
      <div className="artist-cover-bottom">
        <div className="artist-cover-rule" aria-hidden="true" />
        <h3 className={cn('artist-cover-name', size)}>{name}</h3>
      </div>
    </div>
  )
}

/** Branded frame for the portrait on any artist's profile page. */
export function ArtistPhotoFrame({ name, imageSrc }: { name: string; imageSrc: string }) {
  return (
    <div className={cn('artist-brand artist-frame', fonts)}>
      <div className="artist-frame-header">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/art-radar-logo.svg" alt="" className="artist-frame-logo" width={20} height={34} />
        <span>ART RADAR</span>
      </div>
      <div className="artist-frame-photo-wrap">
        <div className="artist-frame-offset" aria-hidden="true" />
        <div className="artist-frame-photo">
          <Image
            src={imageSrc}
            alt={name}
            fill
            className="object-cover object-top"
            sizes="(max-width: 1024px) 320px, 25vw"
          />
        </div>
      </div>
      <div className="artist-frame-footer">Keep art on your radar.</div>
    </div>
  )
}
