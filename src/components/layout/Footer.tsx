import Link from 'next/link'
import {
  Instagram,
  Globe,
  Building2,
  Calendar,
  Baby,
  User,
  Newspaper,
  MessageCircle,
  MapPin,
  Clock,
  Info,
  Mail,
  Heart,
  Store,
  Handshake,
  type LucideIcon,
} from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { SITE_URL } from '@/lib/seo'

const linkClass = 'inline-flex items-center gap-2 text-ink-600 hover:text-primary transition-colors'

const EXPLORE_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/galleries', label: 'Galleries', icon: Building2 },
  { href: '/events', label: 'Events', icon: Calendar },
  { href: '/collaboration/open-calls', label: 'Open Calls', icon: Handshake },
  { href: '/collaboration/competitions', label: 'Competitions', icon: Handshake },
  { href: '/collaboration/prizes', label: 'Prizes', icon: Handshake },
  { href: '/for-kids', label: 'For Kids', icon: Baby },
  { href: '/artists', label: 'Artists', icon: User },
  { href: '/news', label: 'News', icon: Newspaper },
  { href: '/ask', label: 'Ask', icon: MessageCircle },
  { href: '/map', label: 'Map', icon: MapPin },
  { href: '/timeline', label: 'Timeline', icon: Clock },
]

const CONTACT_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/about', label: 'About', icon: Info },
  { href: '/contact', label: 'Contact', icon: Mail },
  { href: '/donate', label: 'Donate', icon: Heart },
  { href: '/for-galleries', label: 'For Galleries', icon: Store },
]

function FooterLink({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) {
  return (
    <Link href={href} className={linkClass}>
      <Icon size={14} className="shrink-0 opacity-80" aria-hidden />
      {label}
    </Link>
  )
}

export function Footer() {
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL

  return (
    <footer className="relative overflow-hidden border-t border-primary/40 w-full min-w-0 mt-16">
      <div className="radar-glow opacity-70" style={{ width: 780, insetInlineStart: -360, insetBlockEnd: -470 }} aria-hidden />
      <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 w-full min-w-0">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <Logo variant="lockup" theme="light" />
            </Link>
            <p className="type-small text-ink-600 max-w-[38ch]">
              Your cultural compass for Dubai&rsquo;s art scene. Galleries, exhibitions, artists, and events — all in one place.
            </p>
          </div>

          <div>
            <h4 className="type-eyebrow mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <FooterLink {...link} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="type-eyebrow mb-4">Areas</h4>
            <ul className="space-y-2.5 text-sm">
              {['DIFC', 'Alserkal Avenue', 'Downtown', 'JBR', 'Abu Dhabi'].map((area) => (
                <li key={area}>
                  <Link
                    href={`/galleries?area=${encodeURIComponent(area)}`}
                    className={linkClass}
                  >
                    <MapPin size={14} className="shrink-0 opacity-80" aria-hidden />
                    {area}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="type-eyebrow mb-4">Contact</h4>
            <p className="type-small text-ink-600 mb-3">
              Have a question or want to list an event? Message us on WhatsApp.
            </p>
            <ul className="space-y-2.5 text-sm">
              {CONTACT_LINKS.map((link) => (
                <li key={link.href}>
                  <FooterLink {...link} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-primary/40 text-sm text-ink-500">
          <p>© {new Date().getFullYear()} Art Radar. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
                aria-label="Art Radar on Instagram"
              >
                <Instagram size={16} />
              </a>
            )}
            <a
              href={SITE_URL}
              className="hover:text-primary transition-colors"
              aria-label="Art Radar website"
            >
              <Globe size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
