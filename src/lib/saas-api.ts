import type {
  AdminTenantRow,
  CompanyAssistantConfig,
  DashboardConversation,
  DashboardMeeting,
  PublicAssistantMeta,
} from '@/types/saas';

const PUBLIC_API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') ||
  'http://localhost:4000';

export class ApiError extends Error {
  readonly statusCode: number;
  readonly isAuthError: boolean;
  readonly isNetworkError: boolean;

  constructor(
    message: string,
    statusCode: number,
    options?: { isNetworkError?: boolean },
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.isAuthError = statusCode === 401;
    this.isNetworkError = Boolean(options?.isNetworkError);
  }
}

interface ApiErrorShape {
  message?: string | string[];
  error?: string;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers,
      credentials: 'same-origin',
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      'Unable to reach the server. Check your internet connection and try again.',
      0,
      { isNetworkError: true },
    );
  }

  const data = (await res.json().catch(() => ({}))) as ApiErrorShape & T;
  if (!res.ok) {
    const rawMsg = data.message;
    const msg = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : rawMsg || data.error || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status);
  }

  return data;
}

export interface SessionAuthResponse {
  user: { id: string; email: string; role: 'CUSTOMER' | 'ADMIN' } | null;
  assistant: {
    id: string;
    brandName: string;
    slug: string;
    publicKey: string;
  } | null;
}

export function loginRequest(email: string, password: string) {
  return requestJson<SessionAuthResponse>('/api/session/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function registerRequest(
  companyName: string,
  email: string,
  password: string,
) {
  return requestJson<SessionAuthResponse>('/api/session/register', {
    method: 'POST',
    body: JSON.stringify({ companyName, email, password }),
  });
}

export function logoutRequest() {
  return requestJson<{ ok: boolean }>('/api/session/logout', {
    method: 'POST',
  });
}

type BackendAssistantResponse = Omit<CompanyAssistantConfig, 'smtpPassword'> & {
  hasSmtpPassword?: boolean;
  compiledPromptLength?: number;
};

function mapBackendAssistant(
  raw: BackendAssistantResponse,
): CompanyAssistantConfig {
  return {
    ...raw,
    smtpPassword: '',
  };
}

export async function fetchMyAssistant(
  signal?: AbortSignal,
): Promise<CompanyAssistantConfig> {
  const data = await requestJson<BackendAssistantResponse>(
    '/api/backend/assistant',
    { method: 'GET', signal },
  );
  return mapBackendAssistant(data);
}

export async function updateMyAssistant(
  config: CompanyAssistantConfig,
): Promise<CompanyAssistantConfig> {
  const parsedPort = Number(config.smtpPort);
  const payload: Record<string, unknown> = {
    brandName: config.brandName,
    slug: config.slug,
    voiceName: config.voiceName,
    websiteUrl: config.websiteUrl,
    companySummary: config.companySummary,
    location: config.location,
    workingHours: config.workingHours,
    contactEmail: config.contactEmail,
    contactPhone: config.contactPhone,
    timezone: config.timezone,
    services: config.services,
    faqs: config.faqs,
    aiRules: config.aiRules,
    extraNotes: config.extraNotes,
    bookingEnabled: config.bookingEnabled,
    bookingDays: config.bookingDays,
    bookingStartTime: config.bookingStartTime,
    bookingEndTime: config.bookingEndTime,
    bookingDurationMinutes: config.bookingDurationMinutes,
    staticMeetingUrl: config.staticMeetingUrl,
    emailMode: config.emailMode === 'custom_smtp' ? 'CUSTOM_SMTP' : 'PLATFORM',
    notificationEmail: config.notificationEmail,
    smtpHost: config.smtpHost,
    smtpPort: Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 465,
    smtpUser: config.smtpUser,
    allowedDomains: config.allowedDomains,
    isActive: config.isActive,
  };

  if (config.smtpPassword.trim()) {
    payload.smtpPassword = config.smtpPassword.trim();
  }

  const data = await requestJson<BackendAssistantResponse>(
    '/api/backend/assistant',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return mapBackendAssistant(data);
}

export interface TestEmailApiResponse {
  sent: boolean;
  modeUsed: 'PLATFORM' | 'CUSTOM_SMTP' | 'PREVIEW_LOG';
  fallbackUsed: boolean;
  message: string;
}

export function sendTestEmailRequest(toEmail?: string) {
  return requestJson<TestEmailApiResponse>('/api/backend/assistant/test-email', {
    method: 'POST',
    body: JSON.stringify(toEmail ? { toEmail } : {}),
  });
}

interface RawConversationRow {
  id: string;
  channel: 'VOICE' | 'CHAT' | 'HYBRID';
  status: 'ACTIVE' | 'ENDED';
  visitorName?: string | null;
  visitorEmail?: string | null;
  interestedTopic?: string | null;
  summary?: string | null;
  createdAt: string;
  _count?: { messages?: number };
}

export async function fetchDashboardConversations(
  limit = 30,
  signal?: AbortSignal,
): Promise<DashboardConversation[]> {
  const data = await requestJson<{ conversations?: RawConversationRow[] }>(
    `/api/backend/conversations?limit=${limit}`,
    { method: 'GET', signal },
  );
  const rows = data.conversations ?? [];
  return rows.map((row) => ({
    id: row.id,
    channel: row.channel,
    status: row.status,
    visitorName: row.visitorName ?? null,
    visitorEmail: row.visitorEmail ?? null,
    interestedTopic: row.interestedTopic || 'General Inquiry',
    summary: row.summary || 'Conversation recorded without summary yet.',
    messageCount: row._count?.messages ?? 0,
    createdAt: new Date(row.createdAt).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }),
  }));
}

interface RawMeetingRow {
  id: string;
  title: string;
  date: string;
  time: string;
  timezone?: string;
  attendeeEmail?: string;
  meetingLink?: string;
  status: 'Confirmed' | 'Pending Link';
}

export async function fetchDashboardMeetings(
  limit = 30,
  signal?: AbortSignal,
): Promise<DashboardMeeting[]> {
  const data = await requestJson<{ meetings?: RawMeetingRow[] }>(
    `/api/backend/meetings?limit=${limit}`,
    { method: 'GET', signal },
  );
  const rows = data.meetings ?? [];
  return rows.map((row) => ({
    id: row.id,
    clientName: row.attendeeEmail?.split('@')[0] || 'Visitor',
    clientEmail: row.attendeeEmail || '',
    topic: row.title,
    date: row.date,
    time: row.time,
    timezone: row.timezone || 'UTC',
    status: row.status,
    meetingLink: row.meetingLink,
  }));
}

export interface AssistantStats {
  totalConversations: number;
  voiceConversations: number;
  chatConversations: number;
  hybridConversations: number;
  totalMessages: number;
  totalMeetings: number;
  topInterests: { topic: string; count: number; pct: number }[];
}

export function fetchAssistantStats(
  signal?: AbortSignal,
): Promise<AssistantStats> {
  return requestJson<AssistantStats>('/api/backend/assistant/stats', {
    method: 'GET',
    signal,
  });
}

export async function fetchAdminTenants(
  signal?: AbortSignal,
): Promise<AdminTenantRow[]> {
  const data = await requestJson<{ tenants?: AdminTenantRow[] }>(
    '/api/backend/admin/tenants',
    { method: 'GET', signal },
  );
  return data.tenants ?? [];
}

export function updateAdminTenantStatus(id: string, isActive: boolean) {
  return requestJson<{ id: string; status: 'Active' | 'Suspended' }>(
    `/api/backend/admin/tenants/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    },
  );
}

export async function fetchPublicAssistant(
  identifier: string,
  signal?: AbortSignal,
): Promise<PublicAssistantMeta> {
  const url = `${PUBLIC_API_BASE}/api/public/assistant/${encodeURIComponent(identifier)}`;
  let res: Response;
  try {
    res = await fetch(url, { method: 'GET', signal, cache: 'no-store' });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError('Unable to reach the voice receptionist server.', 0, {
      isNetworkError: true,
    });
  }

  const data = (await res
    .json()
    .catch(() => ({}))) as ApiErrorShape & PublicAssistantMeta;
  if (!res.ok) {
    const rawMsg = data.message;
    const msg = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : rawMsg || data.error || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status);
  }
  return data;
}
