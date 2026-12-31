import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { isMockMode, MOCK_SESSION_COOKIE } from '@/lib/mock/enabled'

export async function middleware(request: NextRequest) {
  // Never run on Next.js internals or static assets (avoid serving HTML for CSS/JS)
  const pathname = request.nextUrl.pathname
  if (pathname.startsWith('/_next/') || pathname.startsWith('/favicon') || pathname.includes('.')) {
    return NextResponse.next({ request })
  }

  let userPresent = false
  let supabaseResponse = NextResponse.next({ request })

  if (isMockMode()) {
    userPresent = Boolean(request.cookies.get(MOCK_SESSION_COOKIE)?.value)
  } else {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            supabaseResponse = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )

    const {
      data: { user },
    } = await supabase.auth.getUser()
    userPresent = Boolean(user)
  }

  // Protect /admin routes
  if (request.nextUrl.pathname.startsWith('/admin') && !request.nextUrl.pathname.startsWith('/admin/login')) {
    if (!userPresent) {
      const loginUrl = new URL('/admin/login', request.url)
      loginUrl.searchParams.set('redirectTo', request.nextUrl.pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  if (request.nextUrl.pathname.startsWith('/artists/profile') && !userPresent) {
    const loginUrl = new URL('/artists/login', request.url)
    loginUrl.searchParams.set('redirectTo', '/artists/profile')
    return NextResponse.redirect(loginUrl)
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/admin/:path*', '/artists/profile'],
}
