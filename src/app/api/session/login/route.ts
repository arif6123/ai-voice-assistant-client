import { NextResponse } from 'next/server';
import {
  buildSessionCookieOptions,
  getBackendApiBase,
} from '@/lib/session-constants';

interface BackendAuthPayload {
  accessToken?: string;
  user?: { id: string; email: string; role: 'CUSTOMER' | 'ADMIN' };
  assistant?: {
    id: string;
    brandName: string;
    slug: string;
    publicKey: string;
  } | null;
  message?: string | string[];
  error?: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const upstream = await fetch(`${getBackendApiBase()}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      cache: 'no-store',
    });

    const data = (await upstream
      .json()
      .catch(() => ({}))) as BackendAuthPayload;

    if (!upstream.ok || !data.accessToken) {
      return NextResponse.json(
        {
          statusCode: upstream.status,
          error: data.error ?? 'Unauthorized',
          message: data.message ?? 'Invalid email or password.',
        },
        { status: upstream.status || 401 },
      );
    }

    const res = NextResponse.json({
      user: data.user ?? null,
      assistant: data.assistant ?? null,
    });
    res.cookies.set({
      ...buildSessionCookieOptions(),
      value: data.accessToken,
    });
    return res;
  } catch {
    return NextResponse.json(
      {
        statusCode: 503,
        error: 'Service Unavailable',
        message: 'Could not reach the authentication server. Please try again.',
      },
      { status: 503 },
    );
  }
}
