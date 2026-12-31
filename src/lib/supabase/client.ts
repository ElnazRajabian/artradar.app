import { createBrowserClient } from '@supabase/ssr'
import { isMockMode } from '@/lib/mock/enabled'
import { createMockBrowserClient } from '@/lib/mock/browser-client'

export function createClient() {
  if (isMockMode()) return createMockBrowserClient()
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
