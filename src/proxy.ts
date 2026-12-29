import { NextResponse, type NextRequest } from 'next/server';
import {
  buildSessionCookieOptions,
  decodeJwtClaims,
  getBackendApiBase,
  isTokenExpired,
  SESSION_COOKIE_NAME,
} from '@/lib/session-constants';

const PROTECTED_PREFIXES = ['/dashboard', '/admin'] as const;
const AUTH_ROUTES = ['/login', '/register'] as const;
const SAFE_HOST_REGEX = /^[a-z0-9.-]+(?::\d+)?$/;

async function buildWidgetCspHeader(publicKey: string): Promise<string> {
  if (!publicKey) return 'frame-ancestors *';

  try {
    const res = await fetch(
      `${getBackendApiBase()}/api/public/assistant/${encodeURIComponent(publicKey)}`,
      {
        method: 'GET',
        cache: 'no-store',
        signal: AbortSignal.timeout(2500),
      },
    );

    if (!res.ok) return 'frame-ancestors *';

    const data = (await res.json().catch(() => null)) as {
      allowedDomains?: unknown;
    } | null;

    if (!data || !Array.isArray(data.allowedDomains) || data.allowedDomains.length === 0) {
      return 'frame-ancestors *';
    }

    const ancestors = new Set<string>([
      "'self'",
      'https://voice.velotexa.com',
    ]);

    for (const raw of data.allowedDomains) {
      if (typeof raw !== 'string') continue;
      const cleaned = raw.trim().toLowerCase();
      if (!cleaned || !SAFE_HOST_REGEX.test(cleaned)) continue;

      if (cleaned === 'localhost' || cleaned === '127.0.0.1') {
        ancestors.add(`http://${cleaned}:*`);
        ancestors.add(`https://${cleaned}:*`);
        continue;
      }

      if (
        cleaned.startsWith('localhost:') ||
        cleaned.startsWith('127.0.0.1:')
      ) {
        ancestors.add(`http://${cleaned}`);
        ancestors.add(`https://${cleaned}`);
        continue;
      }

      const bare = cleaned.replace(/^www\./, '');
      ancestors.add(`https://${cleaned}`);
      ancestors.add(`https://www.${bare}`);
    }

    return `frame-ancestors ${Array.from(ancestors).join(' ')}`;
  } catch {
    return 'frame-ancestors *';
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Dynamic per-company iframe embedding lock for /widget/[publicKey]
  if (pathname.startsWith('/widget/')) {
    const publicKey = pathname.slice('/widget/'.length).split('/')[0] ?? '';
    const csp = await buildWidgetCspHeader(publicKey);
    const res = NextResponse.next();
    res.headers.set('Content-Security-Policy', csp);
    return res;
  }

  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const claims = rawToken ? decodeJwtClaims(rawToken) : null;
  const validSession = Boolean(rawToken && claims && !isTokenExpired(claims));

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (isProtected && !validSession) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    const res = NextResponse.redirect(loginUrl);
    if (rawToken) {
      res.cookies.set({ ...buildSessionCookieOptions(0), value: '' });
    }
    return res;
  }

  if (isAdminRoute && validSession && claims?.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (isAuthRoute && validSession) {
    const dest = claims?.role === 'ADMIN' ? '/admin' : '/dashboard';
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/widget/:path*',
    '/dashboard',
    '/dashboard/:path*',
    '/admin',
    '/admin/:path*',
    '/login',
    '/register',
  ],
};
