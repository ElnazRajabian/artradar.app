import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { isMockMode, MOCK_SESSION_COOKIE } from '@/lib/mock/enabled'
import { executeMockQuery, type MockQueryRequest } from '@/lib/mock/query'
import {
  destroyMockSession,
  getMockUserByToken,
  mockUserPublic,
  signInMockUser,
  signUpMockUser,
} from '@/lib/mock/auth'

export const dynamic = 'force-dynamic'

function sessionCookie(token: string | null) {
  if (!token) {
    return {
      name: MOCK_SESSION_COOKIE,
      value: '',
      options: { httpOnly: false, path: '/', maxAge: 0 },
    }
  }
  return {
    name: MOCK_SESSION_COOKIE,
    value: token,
    options: { httpOnly: false, path: '/', sameSite: 'lax' as const, maxAge: 60 * 60 * 24 * 7 },
  }
}

export async function POST(request: NextRequest) {
  if (!isMockMode()) {
    return NextResponse.json({ error: 'Mock mode is disabled' }, { status: 404 })
  }

  const body = await request.json()
  const cookieStore = await cookies()
  const token = cookieStore.get(MOCK_SESSION_COOKIE)?.value || null

  if (body.type === 'query') {
    const result = executeMockQuery(body.request as MockQueryRequest)
    return NextResponse.json(result)
  }

  if (body.type === 'getUser') {
    const user = getMockUserByToken(token)
    return NextResponse.json({ data: { user: user ? mockUserPublic(user) : null }, error: null })
  }

  if (body.type === 'signIn') {
    const result = signInMockUser(String(body.email || ''), String(body.password || ''))
    const response = NextResponse.json({
      data: {
        user: result.user ? mockUserPublic(result.user) : null,
        session: result.user ? { user: mockUserPublic(result.user) } : null,
      },
      error: result.error,
    })
    if (result.token) {
      const cookie = sessionCookie(result.token)
      response.cookies.set(cookie.name, cookie.value, cookie.options)
    }
    return response
  }

  if (body.type === 'signUp') {
    const result = signUpMockUser(String(body.email || ''), String(body.password || ''))
    const response = NextResponse.json({
      data: {
        user: result.user ? mockUserPublic(result.user) : null,
        session: result.user ? { user: mockUserPublic(result.user) } : null,
      },
      error: result.error,
    })
    if (result.token) {
      const cookie = sessionCookie(result.token)
      response.cookies.set(cookie.name, cookie.value, cookie.options)
    }
    return response
  }

  if (body.type === 'signOut') {
    destroyMockSession(token)
    const response = NextResponse.json({ error: null })
    const cookie = sessionCookie(null)
    response.cookies.set(cookie.name, cookie.value, cookie.options)
    return response
  }

  return NextResponse.json({ error: 'Unknown mock action' }, { status: 400 })
}
