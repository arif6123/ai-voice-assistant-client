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
    const upstream = await fetch(`${getBackendApiBase()}/api/auth/register`, {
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
          error: data.error ?? 'Bad Request',
          message: data.message ?? 'Unable to create account.',
        },
        { status: upstream.status || 400 },
      );
    }

    const res = NextResponse.json(
      {
        user: data.user ?? null,
        assistant: data.assistant ?? null,
      },
      { status: 201 },
    );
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
        message: 'Could not reach the registration server. Please try again.',
      },
      { status: 503 },
    );
  }
}
