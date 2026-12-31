import { randomUUID } from 'crypto'
import { MOCK_SESSION_COOKIE } from './enabled'
import { readStore, updateStore, type MockUser } from './store'

export function getMockUserByToken(token: string | undefined | null): MockUser | null {
  if (!token) return null
  const store = readStore()
  const userId = store.sessions[token]
  if (!userId) return null
  return store.users.find((user) => user.id === userId) || null
}

export function getMockUserById(id: string): MockUser | null {
  return readStore().users.find((user) => user.id === id) || null
}

export function createMockSession(userId: string): string {
  const token = randomUUID()
  updateStore((store) => {
    store.sessions[token] = userId
  })
  return token
}

export function destroyMockSession(token: string | undefined | null) {
  if (!token) return
  updateStore((store) => {
    delete store.sessions[token]
  })
}

export function signInMockUser(email: string, password: string) {
  const store = readStore()
  const user = store.users.find(
    (row) => row.email.toLowerCase() === email.trim().toLowerCase() && row.password === password
  )
  if (!user) return { user: null, token: null, error: { message: 'Invalid login credentials' } }
  const token = createMockSession(user.id)
  return { user, token, error: null }
}

export function signUpMockUser(email: string, password: string) {
  const normalized = email.trim().toLowerCase()
  const store = readStore()
  if (store.users.some((user) => user.email.toLowerCase() === normalized)) {
    return { user: null, token: null, error: { message: 'User already registered' } }
  }
  const user: MockUser = {
    id: randomUUID(),
    email: normalized,
    password,
    created_at: new Date().toISOString(),
  }
  updateStore((draft) => {
    draft.users.push(user)
  })
  const token = createMockSession(user.id)
  return { user, token, error: null }
}

export function readMockTokenFromCookieHeader(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null
  const parts = cookieHeader.split(';').map((part) => part.trim())
  const match = parts.find((part) => part.startsWith(`${MOCK_SESSION_COOKIE}=`))
  return match ? decodeURIComponent(match.slice(MOCK_SESSION_COOKIE.length + 1)) : null
}

export function mockUserPublic(user: MockUser) {
  return {
    id: user.id,
    email: user.email,
    created_at: user.created_at,
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    role: 'authenticated',
  }
}
