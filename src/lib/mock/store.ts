import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'fs'
import path from 'path'
import type { AdminProfile, Artist } from '@/types'
import {
  MOCK_ADMIN_EMAIL,
  MOCK_ADMIN_ID,
  MOCK_ADMIN_PASSWORD,
  MOCK_PENDING_ARTIST_EMAIL,
  MOCK_PENDING_ARTIST_PASSWORD,
  MOCK_PENDING_ARTIST_USER_ID,
  SEED_ARTISTS,
  SEED_ARTWORKS,
  SEED_PROFILES,
} from './seed'

export interface MockUser {
  id: string
  email: string
  password: string
  created_at: string
}

export interface MockStore {
  users: MockUser[]
  sessions: Record<string, string>
  artists: Artist[]
  admin_profiles: AdminProfile[]
  tables: Record<string, Record<string, unknown>[]>
}

const STORE_DIR = path.join(process.cwd(), '.mock-data')
const STORE_PATH = path.join(STORE_DIR, 'store.json')

function emptyTables(): Record<string, Record<string, unknown>[]> {
  return {
    galleries: [],
    events: [],
    event_artists: [],
    gallery_artists: [],
    news: [],
    collaborations: [],
    subscribers: [],
    gallery_areas: [],
    special_events: [],
    crm_leads: [],
    artist_artworks: SEED_ARTWORKS.map((row) => ({ ...row })),
  }
}

export function createSeedStore(): MockStore {
  const created = '2026-03-01T00:00:00.000Z'
  return {
    users: [
      { id: MOCK_ADMIN_ID, email: MOCK_ADMIN_EMAIL, password: MOCK_ADMIN_PASSWORD, created_at: created },
      {
        id: MOCK_PENDING_ARTIST_USER_ID,
        email: MOCK_PENDING_ARTIST_EMAIL,
        password: MOCK_PENDING_ARTIST_PASSWORD,
        created_at: created,
      },
    ],
    sessions: {},
    artists: SEED_ARTISTS.map((row) => ({ ...row })),
    admin_profiles: SEED_PROFILES.map((row) => ({ ...row })),
    tables: emptyTables(),
  }
}

export function readStore(): MockStore {
  if (!existsSync(STORE_PATH)) {
    const seed = createSeedStore()
    writeStore(seed)
    return seed
  }
  try {
    const parsed = JSON.parse(readFileSync(STORE_PATH, 'utf8')) as MockStore
    return {
      ...createSeedStore(),
      ...parsed,
      tables: {
        ...emptyTables(),
        ...(parsed.tables || {}),
        artist_artworks:
          parsed.tables?.artist_artworks && parsed.tables.artist_artworks.length > 0
            ? parsed.tables.artist_artworks
            : emptyTables().artist_artworks,
      },
    }
  } catch {
    const seed = createSeedStore()
    writeStore(seed)
    return seed
  }
}

export function writeStore(store: MockStore) {
  mkdirSync(STORE_DIR, { recursive: true })
  const { users, sessions, artists, admin_profiles, tables } = store
  writeFileSync(STORE_PATH, JSON.stringify({ users, sessions, artists, admin_profiles, tables }, null, 2))
}

export function updateStore(mutator: (store: MockStore) => void): MockStore {
  const store = readStore()
  mutator(store)
  writeStore(store)
  return store
}

export function getTableRows(store: MockStore, table: string): Record<string, unknown>[] {
  if (table === 'artists') return store.artists as unknown as Record<string, unknown>[]
  if (table === 'admin_profiles') return store.admin_profiles as unknown as Record<string, unknown>[]
  if (!store.tables[table]) store.tables[table] = []
  return store.tables[table]
}

export function setTableRows(store: MockStore, table: string, rows: Record<string, unknown>[]) {
  if (table === 'artists') {
    store.artists = rows as unknown as Artist[]
    return
  }
  if (table === 'admin_profiles') {
    store.admin_profiles = rows as unknown as AdminProfile[]
    return
  }
  store.tables[table] = rows
}
