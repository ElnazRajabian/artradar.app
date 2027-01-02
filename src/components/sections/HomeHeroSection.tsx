import Link from 'next/link'
import Image from 'next/image'
import { Logo } from '@/components/brand/Logo'
import { getPlaceholderImage } from '@/lib/utils'
import type { Gallery } from '@/types'

interface HomeHeroSectionProps {
  stats: {
    venues: number
    artists: number
    events: number
  }
  galleries: Gallery[]
}

export function HomeHeroSection({ stats, galleries }: HomeHeroSectionProps) {
  const strip = galleries.filter((gallery) => gallery.cover_image_url).slice(0, 8)
  const fallbackStrip = strip.length > 0 ? strip : galleries.slice(0, 8)

  return (
    <>
      <section className="relative overflow-x-clip">
        <div
          className="radar-glow"
          style={{ width: 'min(96vw, 1100px)', top: 'calc(min(96vw, 1100px) / -2)', right: 'calc(min(96vw, 1100px) / -2.4)' }}
          aria-hidden
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 sm:pt-16 pb-10 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-center gap-6 lg:gap-12">
            <div className="grid gap-4 sm:gap-6 content-start">
              <p className="radar-kicker">
                <span className="dot" aria-hidden />
                Art discovery and experiences
              </p>
              <h1 className="font-display font-extrabold uppercase text-primary leading-[0.86] tracking-[-0.005em] text-[clamp(3rem,8.4vw,8.25rem)]">
                <span className="block">Art</span>
                <span className="block">Radar</span>
              </h1>
              <span className="radar-rule !mt-0 w-[5.5rem]" aria-hidden />
              <p className="text-[clamp(1.15rem,1.7vw,1.5rem)] leading-snug text-ink-900 max-w-[36ch]">
                Art Radar is a free directory of galleries, exhibitions, artists, and art prizes across Dubai, Abu Dhabi, and the wider MENA region — built for collectors, curators, and anyone exploring the UAE art scene.
              </p>
              <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-ink-500">
                Keep art on your radar.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pr-16 sm:pr-0">
                <Link href="/events" className="radar-btn radar-btn-primary w-full sm:w-auto">
                  See what&apos;s on
                </Link>
                <Link href="/taste" className="radar-btn radar-btn-ghost w-full sm:w-auto">
                  Find your taste
                </Link>
              </div>
              <p className="font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-ink-500">
                Dubai · Abu Dhabi
              </p>
            </div>

            <div className="relative grid place-items-center aspect-square max-w-[168px] sm:max-w-[280px] lg:max-w-[540px] w-full justify-self-center lg:justify-self-end order-first lg:order-none">
              <div className="absolute inset-[-14%]" aria-hidden>
                {[34, 56, 78, 100].map((size, i) => (
                  <span
                    key={size}
                    className="absolute inset-0 m-auto rounded-full border border-primary/45"
                    style={{ width: `${size}%`, height: `${size}%`, opacity: 0.55 - i * 0.1 }}
                  />
                ))}
              </div>
              <Logo variant="mark" className="relative [&_.logo-mark]:h-16 [&_.logo-mark]:w-16 sm:[&_.logo-mark]:h-[7.5rem] sm:[&_.logo-mark]:w-[7.5rem] lg:[&_.logo-mark]:h-40 lg:[&_.logo-mark]:w-40 drop-shadow-[0_30px_40px_rgb(243_75_33_/_0.35)]" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-12 sm:mt-16 pt-6 border-t border-primary/40">
            <div>
              <b className="block font-display font-bold text-[clamp(2rem,4vw,3.5rem)] leading-none text-ink-900">{stats.venues}</b>
              <span className="block mt-2 text-sm text-ink-500">galleries, museums and libraries</span>
            </div>
            <div>
              <b className="block font-display font-bold text-[clamp(2rem,4vw,3.5rem)] leading-none text-ink-900">{stats.artists}</b>
              <span className="block mt-2 text-sm text-ink-500">artist profiles</span>
            </div>
            <div>
              <b className="block font-display font-bold text-[clamp(2rem,4vw,3.5rem)] leading-none text-ink-900">{stats.events}</b>
              <span className="block mt-2 text-sm text-ink-500">events on the calendar</span>
            </div>
          </div>
        </div>
      </section>

      {fallbackStrip.length > 0 && (
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-5 sm:px-8 lg:px-12 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {fallbackStrip.map((gallery) => (
            <Link
              key={gallery.id}
              href={`/galleries/${gallery.slug}`}
              className="relative snap-start shrink-0 w-[min(72vw,280px)] overflow-hidden rounded-lg bg-ink-100"
            >
              <Image
                src={gallery.cover_image_url || getPlaceholderImage('gallery', gallery.slug)}
                alt={gallery.name}
                width={560}
                height={760}
                className="h-[clamp(300px,34vw,480px)] w-full object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 px-4 pb-3.5 pt-12 text-[13px] leading-snug text-cream bg-gradient-to-t from-ink-950/70 to-transparent">
                {gallery.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
