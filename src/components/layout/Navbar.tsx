'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X, ChevronDown } from 'lucide-react'
import { cn, GALLERY_TYPES } from '@/lib/utils'
import { Logo } from '@/components/brand/Logo'

const NAV_LINKS = [
  { href: '/events', label: "What's on" },
  { href: '/events?event_type=workshop', label: 'Workshops' },
  { href: '/artists', label: 'Artists' },
  { href: '/taste', label: 'Find your taste' },
  { href: '/news', label: 'News' },
  { href: '/map', label: 'Map' },
]

const GALLERY_NAV_LINKS = [
  { href: '/galleries', label: 'All Galleries' },
  ...GALLERY_TYPES.map((type) => ({
    href: `/galleries?type=${type.value}`,
    label: type.label,
  })),
]

const COLLABORATION_NAV_LINKS = [
  { href: '/collaboration/open-calls', label: 'Open Calls' },
  { href: '/collaboration/competitions', label: 'Competitions' },
  { href: '/collaboration/prizes', label: 'Prizes' },
]

const MOBILE_EXTRA_LINKS = [
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact Us' },
]

export function Navbar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileGalleriesOpen, setMobileGalleriesOpen] = useState(false)
  const [mobileCollaborationOpen, setMobileCollaborationOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const isGalleriesActive = pathname === '/galleries' || pathname.startsWith('/galleries/')
  const isCollaborationActive = pathname.startsWith('/collaboration')
  const activeGalleryType = searchParams.get('type')
  const activeEventType = searchParams.get('event_type')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  useEffect(() => {
    setMobileOpen(false)
    setMobileGalleriesOpen(false)
    setMobileCollaborationOpen(false)
  }, [pathname])

  const isNavLinkActive = (href: string) => {
    if (href === '/events?event_type=workshop') {
      return pathname === '/events' && activeEventType === 'workshop'
    }
    if (href === '/events') {
      return pathname.startsWith('/events') && activeEventType !== 'workshop'
    }
    return pathname.startsWith(href)
  }

  const navLinkClass = (active: boolean) =>
    cn(
      'relative px-2.5 py-2.5 text-sm font-semibold text-ink-700 hover:text-ink-900 transition-colors inline-flex items-center gap-1',
      'after:absolute after:inset-x-2.5 after:bottom-1 after:h-0.5 after:rounded-full after:bg-primary after:origin-left after:transition-transform',
      active ? 'text-ink-900 after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
    )

  return (
    <nav
      className={cn(
        'sticky top-0 z-50 w-full min-w-0 transition-[background-color,border-color,backdrop-filter]',
        scrolled || mobileOpen
          ? 'bg-cream/90 backdrop-blur-md border-b border-ink-200'
          : 'bg-transparent border-b border-transparent'
      )}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 w-full min-w-0">
        <div className="flex items-center justify-between h-16 md:h-[76px] min-w-0 gap-6">
          <div className="grid grid-cols-3 items-center w-full md:hidden">
            <Link href="/" className="justify-self-start">
              <Logo variant="mark" />
            </Link>
            <Link
              href="/"
              className="justify-self-center font-display text-sm font-bold uppercase tracking-[0.18em] text-ink-900"
            >
              Art Radar
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="w-11 h-11 rounded-full bg-ink-900 text-cream justify-self-end grid place-items-center"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <Link href="/" className="hidden md:flex items-center gap-2.5 group shrink-0">
            <Logo variant="mark" />
            <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-ink-900">
              Art Radar
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-0.5 mx-auto">
            <div className="relative group">
              <Link href="/galleries" className={navLinkClass(isGalleriesActive)}>
                Galleries
                <ChevronDown size={14} className="shrink-0 transition-transform group-hover:rotate-180" />
              </Link>
              <div className="absolute left-0 top-full pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all">
                <div className="min-w-[10rem] rounded-xl border border-ink-200 bg-card py-1 shadow-lg">
                  {GALLERY_NAV_LINKS.map((link) => {
                    const typeParam = link.href.includes('type=') ? link.href.split('type=')[1] : null
                    const isActive = typeParam
                      ? pathname === '/galleries' && activeGalleryType === typeParam
                      : pathname === '/galleries' && !activeGalleryType
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          'block px-3 py-2 text-sm transition-colors',
                          isActive
                            ? 'text-primary bg-primary/10 font-medium'
                            : 'text-ink-600 hover:text-ink-900 hover:bg-ink-50'
                        )}
                      >
                        {link.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="relative group">
              <Link href="/collaboration/open-calls" className={navLinkClass(isCollaborationActive)}>
                Open calls
                <ChevronDown size={14} className="shrink-0 transition-transform group-hover:rotate-180" />
              </Link>
              <div className="absolute left-0 top-full pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all">
                <div className="min-w-[10rem] rounded-xl border border-ink-200 bg-card py-1 shadow-lg">
                  {COLLABORATION_NAV_LINKS.map((link) => {
                    const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`)
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          'block px-3 py-2 text-sm transition-colors',
                          isActive
                            ? 'text-primary bg-primary/10 font-medium'
                            : 'text-ink-600 hover:text-ink-900 hover:bg-ink-50'
                        )}
                      >
                        {link.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>

            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={navLinkClass(isNavLinkActive(link.href))}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <Link href="/artists/join" className="hidden md:inline-flex radar-btn radar-btn-primary h-10 px-5 text-xs shrink-0">
            Join as artist
          </Link>
        </div>
      </div>

      {mobileOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 top-16 z-40 bg-ink-950/40 md:hidden"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed top-16 left-0 right-0 z-[41] md:hidden bg-cream shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <ul className="px-5 py-4">
              <li>
                <button
                  type="button"
                  onClick={() => setMobileGalleriesOpen(!mobileGalleriesOpen)}
                  className={cn(
                    'w-full py-3 text-left font-display text-2xl font-bold uppercase border-b border-ink-200 inline-flex items-center justify-between',
                    isGalleriesActive ? 'text-primary' : 'text-ink-900'
                  )}
                >
                  Galleries
                  <ChevronDown size={18} className={cn('transition-transform', mobileGalleriesOpen && 'rotate-180')} />
                </button>
                {mobileGalleriesOpen && (
                  <ul className="py-2">
                    {GALLERY_NAV_LINKS.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-2 pl-3 text-sm text-ink-600"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setMobileCollaborationOpen(!mobileCollaborationOpen)}
                  className={cn(
                    'w-full py-3 text-left font-display text-2xl font-bold uppercase border-b border-ink-200 inline-flex items-center justify-between',
                    isCollaborationActive ? 'text-primary' : 'text-ink-900'
                  )}
                >
                  Open calls
                  <ChevronDown size={18} className={cn('transition-transform', mobileCollaborationOpen && 'rotate-180')} />
                </button>
                {mobileCollaborationOpen && (
                  <ul className="py-2">
                    {COLLABORATION_NAV_LINKS.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-2 pl-3 text-sm text-ink-600"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'block py-3 font-display text-2xl font-bold uppercase border-b border-ink-200',
                      isNavLinkActive(link.href) ? 'text-primary' : 'text-ink-900'
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {MOBILE_EXTRA_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 font-display text-2xl font-bold uppercase border-b border-ink-200 text-ink-900"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="pt-5">
                <Link href="/artists/join" onClick={() => setMobileOpen(false)} className="radar-btn radar-btn-primary w-full">
                  Join as artist
                </Link>
              </li>
            </ul>
          </div>
        </>
      )}
    </nav>
  )
}
