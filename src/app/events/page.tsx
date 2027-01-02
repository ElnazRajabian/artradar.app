import type { Metadata } from 'next'
import { Suspense } from 'react'
import { fetchFilteredEvents } from '@/lib/data/queries'
import { getEventsPageBanners } from '@/lib/banners'
import { EventCard } from '@/components/cards/EventCard'
import { FilterBar } from '@/components/sections/FilterBar'
import { PageBanner } from '@/components/sections/PageBanner'
import { EventCardSkeleton } from '@/components/ui/Skeleton'
import { EmptyState, PageHeader, SectionHeader } from '@/components/ui/Typography'
import { getArtRadarEdition } from '@/lib/art-radar-editions'
import type { Event } from '@/types'

export const metadata: Metadata = {
  title: 'Events',
  description: 'Find exhibitions, talks, art fairs, workshops, and performances happening in Dubai. Upcoming and past events calendar.',
  keywords: ['art events Dubai', 'exhibitions Dubai', 'art exhibitions', 'Dubai events', 'DIFC exhibitions'],
  openGraph: {
    title: 'Events | Art Radar',
    description: 'Find exhibitions, talks, art fairs, workshops, and performances happening in Dubai.',
    url: '/events',
  },
  alternates: { canonical: '/events' },
  robots: { index: true, follow: true },
}

export const revalidate = 60

interface Props {
  searchParams: Promise<{
    q?: string
    area?: string
    event_type?: string
    status?: string
  }>
}

function hasActiveFilters(params: { q?: string; area?: string; event_type?: string }) {
  return Boolean(params.q || params.area || params.event_type)
}

function sortPastEditions(events: Event[]) {
  return [...events].sort((a, b) => {
    const editionA = getArtRadarEdition(a.slug)?.edition ?? 0
    const editionB = getArtRadarEdition(b.slug)?.edition ?? 0
    if (editionA !== editionB) return editionB - editionA
    return (b.start_date || '').localeCompare(a.start_date || '')
  })
}

function EventGrid({ events }: { events: Event[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  )
}

function UpcomingEmpty({ filtered }: { filtered: boolean }) {
  return (
    <div className="rounded-2xl border border-ink-200 bg-card px-5 py-8 sm:px-8 sm:py-10 text-center">
      <p className="type-h3 text-primary">
        {filtered ? 'No upcoming events match these filters.' : 'New events coming soon'}
      </p>
      <p className="mt-2 text-sm sm:text-base text-ink-600">
        {filtered ? 'Try another type or search, or browse the past editions below.' : 'Keep art on your radar.'}
      </p>
    </div>
  )
}

async function EventsGrid({ searchParams }: Props) {
  const params = await searchParams
  const filters = {
    q: params.q,
    area: params.area,
    event_type: params.event_type,
    exclude_workshops: !params.event_type,
    limit: 24,
  }
  const filtered = hasActiveFilters(params)
  const status = params.status

  if (status === 'past' || status === 'active' || status === 'all' || status === 'upcoming') {
    const events = await fetchFilteredEvents({ ...filters, status })
    const list = status === 'past' ? sortPastEditions(events) : events

    if (list.length === 0) {
      if (status === 'upcoming') return <UpcomingEmpty filtered={filtered} />
      return (
        <EmptyState
          title="No events found"
          description="Try adjusting your filters or check back soon."
          className="py-12"
        />
      )
    }

    return <EventGrid events={list} />
  }

  const [upcoming, past] = await Promise.all([
    fetchFilteredEvents({ ...filters, status: 'upcoming' }),
    fetchFilteredEvents({ ...filters, status: 'past' }),
  ])
  const pastEditions = sortPastEditions(past.filter((event) => getArtRadarEdition(event.slug)))

  return (
    <div className="space-y-12 sm:space-y-16">
      <section>
        <SectionHeader
          title="Upcoming"
          subtitle="What's on next across Dubai."
          className="mb-6"
        />
        {upcoming.length > 0 ? <EventGrid events={upcoming} /> : <UpcomingEmpty filtered={filtered} />}
      </section>

      <section>
        <SectionHeader
          title="Past editions"
          subtitle="Art Radar gatherings, newest first. Open an edition for the photo gallery."
          className="mb-6"
        />
        {pastEditions.length > 0 ? (
          <EventGrid events={pastEditions} />
        ) : (
          <EmptyState
            title="No past editions match these filters."
            description="Clear the filters to see the Art Radar editions."
            className="py-10"
          />
        )}
      </section>
    </div>
  )
}

export default async function EventsPage({ searchParams }: Props) {
  const banners = await getEventsPageBanners()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full min-w-0">
      <PageBanner items={banners} size="compact" className="mb-8 sm:mb-10" />

      <PageHeader
        eyebrow="Calendar"
        title="Events"
        description="Exhibitions, talks, workshops, and performances across Dubai."
      />

      <div className="mb-6">
        <Suspense fallback={null}>
          <FilterBar mode="events" defaultEventStatus="" />
        </Suspense>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 9 }).map((_, i) => <EventCardSkeleton key={i} />)}
          </div>
        }
      >
        <EventsGrid searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
