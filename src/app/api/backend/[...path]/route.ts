import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import {
  buildSessionCookieOptions,
  getBackendApiBase,
  SESSION_COOKIE_NAME,
} from '@/lib/session-constants';

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      {
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Session expired. Please sign in again.',
      },
      { status: 401 },
    );
  }

  const targetUrl = new URL(
    `${getBackendApiBase()}/api/${path.join('/')}`,
  );
  request.nextUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });

  const headers = new Headers();
  headers.set('Authorization', `Bearer ${token}`);
  const contentType = request.headers.get('content-type');
  if (contentType) {
    headers.set('Content-Type', contentType);
  }

  const hasBody = !['GET', 'HEAD'].includes(request.method.toUpperCase());
  const body = hasBody ? await request.text() : undefined;

  try {
    const upstream = await fetch(targetUrl.toString(), {
      method: request.method,
      headers,
      body: body && body.length > 0 ? body : undefined,
      cache: 'no-store',
    });

    const responseText = await upstream.text();
    const res = new NextResponse(responseText, {
      status: upstream.status,
      headers: {
        'Content-Type':
          upstream.headers.get('content-type') || 'application/json',
      },
    });

    // Clear stale HttpOnly cookie automatically on upstream 401
    if (upstream.status === 401) {
      res.cookies.set({
        ...buildSessionCookieOptions(0),
        value: '',
      });
    }

    return res;
  } catch {
    return NextResponse.json(
      {
        statusCode: 503,
        error: 'Service Unavailable',
        message: 'Backend server is temporarily unreachable. Please try again.',
      },
      { status: 503 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PATCH = proxyRequest;
export const PUT = proxyRequest;
export const DELETE = proxyRequest;
