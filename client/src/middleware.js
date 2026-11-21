import { NextResponse } from 'next/server';

/**
 * In-memory cache for redirects to prevent hitting backend on every single page request.
 */
let redirectsCache = null;
let lastFetched = 0;
const CACHE_TTL = 60 * 1000; // 1 minute

async function getRedirectMap() {
  const now = Date.now();
  if (redirectsCache && now - lastFetched < CACHE_TTL) {
    return redirectsCache;
  }

  try {
    const apiUrl = process.env.API_INTERNAL_URL || 'http://127.0.0.1:5050/api/v1';
    const res = await fetch(`${apiUrl}/redirects`, { next: { revalidate: 60 } });
    if (!res.ok) return redirectsCache || new Map();
    const json = await res.json();
    const list = json?.data || [];
    const map = new Map(list.map((r) => [r.fromPath, { to: r.toPath, type: r.type || 301 }]));
    redirectsCache = map;
    lastFetched = now;
    return map;
  } catch {
    return redirectsCache || new Map();
  }
}

export async function middleware(req) {
  const pathname = req.nextUrl.pathname;

  // Don't intercept static assets, images or api routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/uploads') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Admin area: bounce to login when there is no session cookie at all.
  // (Real auth happens on the API; this just avoids flashing the panel.)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const hasSession = req.cookies.has('accessToken') || req.cookies.has('refreshToken');
    if (!hasSession && !pathname.startsWith('/admin/login')) {
      const url = new URL('/admin/login', req.nextUrl.origin);
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const map = await getRedirectMap();
  const match = map.get(pathname);

  if (match) {
    const destination = match.to.startsWith('http')
      ? match.to
      : new URL(match.to, req.nextUrl.origin);
    const statusCode = match.type === 302 ? 302 : 301;
    return NextResponse.redirect(destination, statusCode);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
