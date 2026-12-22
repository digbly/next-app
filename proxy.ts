import { NextResponse, type NextRequest } from 'next/server'

const SESSION_COOKIES = ['authjs.session-token', '__Secure-authjs.session-token']

const PROTECTED_PREFIXES = ['/admin', '/account']

/**
 * Fast cookie-presence redirect only. The real authorization check lives in
 * the server layouts (`requireUser`/`requireAdmin`), which query the database.
 *
 * Auth pages are intentionally not redirected here: a stale or invalid cookie
 * must be able to reach `/login` or a redirect loop would trap the browser.
 */
export default function proxy(request: NextRequest) {
  const hasSession = SESSION_COOKIES.some((name) => request.cookies.has(name))
  const { pathname } = request.nextUrl

  if (!hasSession && PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/account/:path*'],
}
