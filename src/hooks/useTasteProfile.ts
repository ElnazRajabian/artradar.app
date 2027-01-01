'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  clearTasteProfile,
  readTasteProfile,
  writeTasteProfile,
} from '@/lib/taste/profile'
import type { TasteProfile } from '@/lib/taste/types'

/**
 * Shared client access to the stored taste profile.
 * Map, trail, and assistant features can use this hook later.
 */
export function useTasteProfile() {
  const [profile, setProfile] = useState<TasteProfile | null>(null)
  const [ready, setReady] = useState(false)

  const refresh = useCallback(() => {
    setProfile(readTasteProfile())
    setReady(true)
  }, [])

  useEffect(() => {
    refresh()
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === 'artradar.tasteProfile.v1') refresh()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('artradar-taste-profile', refresh)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('artradar-taste-profile', refresh)
    }
  }, [refresh])

  const save = useCallback((next: TasteProfile) => {
    writeTasteProfile(next)
    setProfile(next)
  }, [])

  const reset = useCallback(() => {
    clearTasteProfile()
    setProfile(null)
  }, [])

  return { profile, ready, save, reset, refresh }
}
