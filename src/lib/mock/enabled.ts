export function isMockMode(): boolean {
  return (
    process.env.ART_RADAR_MOCK === '1' ||
    process.env.NEXT_PUBLIC_ART_RADAR_MOCK === '1'
  )
}

export const MOCK_SESSION_COOKIE = 'artradar_mock_session'
