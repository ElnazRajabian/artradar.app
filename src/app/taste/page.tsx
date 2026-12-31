import { fetchApprovedTasteArtworks, pickStyleIllustrations } from '@/lib/taste/artworks'
import { TasteQuiz } from '@/components/taste/TasteQuiz'

export const revalidate = 60

export default async function TastePage() {
  const artworks = await fetchApprovedTasteArtworks()
  const illustrations = pickStyleIllustrations(artworks)

  return <TasteQuiz artworks={artworks} illustrations={illustrations} />
}
