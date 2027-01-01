import { fetchTasteDeck, deckUsesSamples } from '@/lib/taste/catalog'
import { pickStyleIllustrations } from '@/lib/taste/artworks'
import { TasteQuiz } from '@/components/taste/TasteQuiz'

export const revalidate = 60

export default async function TastePage() {
  const artworks = await fetchTasteDeck()
  const illustrations = pickStyleIllustrations(artworks)

  return <TasteQuiz artworks={artworks} illustrations={illustrations} sampleCollection={deckUsesSamples(artworks)} />
}
