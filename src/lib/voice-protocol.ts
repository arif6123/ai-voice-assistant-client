export const VOICE_WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000/ws/voice';

export interface ServerWsMessage {
  type:
    | 'ready'
    | 'audio'
    | 'transcript'
    | 'interrupted'
    | 'turn_complete'
    | 'call_ended'
    | 'error';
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
