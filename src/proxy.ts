import { NextResponse, type NextRequest } from 'next/server';
import {
  buildSessionCookieOptions,
  decodeJwtClaims,
  isTokenExpired,
  SESSION_COOKIE_NAME,
} from '@/lib/session-constants';

const PROTECTED_PREFIXES = ['/dashboard', '/admin'] as const;
const AUTH_ROUTES = ['/login', '/register'] as const;

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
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
    '/dashboard',
    '/dashboard/:path*',
    '/admin',
    '/admin/:path*',
    '/login',
    '/register',
  ],
};
