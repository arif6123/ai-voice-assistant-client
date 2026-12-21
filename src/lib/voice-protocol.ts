import type { BookedMeeting } from '@/types/receptionist';

export const VOICE_WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000/ws/voice';

/** REST API base URL derived from NEXT_PUBLIC_API_URL or the WebSocket URL */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  VOICE_WS_URL.replace(/^wss:/i, 'https:')
    .replace(/^ws:/i, 'http:')
    .replace(/\/ws\/voice\/?$/i, '');

/** Appends ?conversationId=... so Voice can smoothly resume a prior Text Chat thread */
export function buildVoiceWsUrl(conversationId?: string | null): string {
  if (!conversationId) return VOICE_WS_URL;
  const separator = VOICE_WS_URL.includes('?') ? '&' : '?';
  return `${VOICE_WS_URL}${separator}conversationId=${encodeURIComponent(conversationId)}`;
}

export interface ServerWsMessage {
  type:
    | 'ready'
    | 'audio'
    | 'transcript'
    | 'interrupted'
    | 'turn_complete'
    | 'ui_action'
    | 'meeting_booked'
    | 'call_ended'
    | 'error';
  conversationId?: string;
  action?: 'SHOW_BOOKING_FORM';
  prefill?: { topic?: string; name?: string; email?: string };
  meeting?: BookedMeeting;
  data?: string;
  mimeType?: string;
  role?: 'user' | 'assistant';
  text?: string;
  reason?: string;
  code?: string;
  message?: string;
}

export function formatTimeLabel(date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function parseServerWsMessage(raw: string): ServerWsMessage | null {
  try {
    return JSON.parse(raw) as ServerWsMessage;
  } catch {
    return null;
  }
}
