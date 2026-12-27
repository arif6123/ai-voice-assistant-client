export const SESSION_COOKIE_NAME = 'velotexa_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function getBackendApiBase(): string {
  return (
    process.env.INTERNAL_API_URL?.replace(/\/+$/, '') ||
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') ||
    'http://localhost:4000'
  );
}

export function buildSessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export interface DecodedJwtClaims {
  sub?: string;
  email?: string;
  role?: 'CUSTOMER' | 'ADMIN';
  exp?: number;
}

/**
 * Decodes JWT payload claims for edge UI routing only.
 * Cryptographic signature verification is always enforced by the NestJS backend.
 */
export function decodeJwtClaims(token: string): DecodedJwtClaims | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    );
    const json = atob(padded);
    return JSON.parse(json) as DecodedJwtClaims;
  } catch {
    return null;
  }
}

export function isTokenExpired(claims: DecodedJwtClaims | null): boolean {
  if (!claims) return true;
  if (typeof claims.exp !== 'number') return false;
  return Date.now() >= claims.exp * 1000;
}
