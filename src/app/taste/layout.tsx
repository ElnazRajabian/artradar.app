import type { Metadata } from 'next'
import { DM_Sans, League_Spartan } from 'next/font/google'
import './taste.css'

const leagueSpartan = League_Spartan({
  subsets: ['latin'],
  variable: '--font-league-spartan',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Find your art taste',
  description:
    'Swipe through a sample collection of open-access artworks, then keep a personal taste profile. Art Radar artists’ works are coming soon.',
  openGraph: {
    title: 'Find your art taste | Art Radar',
    description: 'A short swipe quiz that learns which artworks stay with you.',
    url: '/taste',
  },
  alternates: { canonical: '/taste' },
}

export default function TasteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`taste-app ${leagueSpartan.variable} ${dmSans.variable}`}>
      {children}
    </div>
  )
}
