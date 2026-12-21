import type { BookedMeeting, TranscriptMessage } from '@/types/receptionist';

const STORAGE_KEY = 'ai_receptionist_session_v1';
const MAX_STORED_MESSAGES = 50;
const MAX_STORED_MEETINGS = 20;

export interface PersistedSession {
  conversationId: string | null;
  messages: TranscriptMessage[];
  meetings: BookedMeeting[];
}

const EMPTY_SESSION: PersistedSession = {
  conversationId: null,
  messages: [],
  meetings: [],
};

let cachedSession: PersistedSession | null = null;
const listeners = new Set<() => void>();

function readFromStorage(): PersistedSession {
  if (typeof window === 'undefined') return EMPTY_SESSION;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_SESSION;
    const parsed = JSON.parse(raw) as Partial<PersistedSession>;
    return {
      conversationId:
        typeof parsed.conversationId === 'string' && parsed.conversationId.trim()
          ? parsed.conversationId.trim()
          : null,
      messages: Array.isArray(parsed.messages)
        ? parsed.messages.slice(-MAX_STORED_MESSAGES)
        : [],
      meetings: Array.isArray(parsed.meetings)
        ? parsed.meetings.slice(0, MAX_STORED_MEETINGS)
        : [],
    };
  } catch {
    return EMPTY_SESSION;
  }
}

function writeToStorage(session: PersistedSession) {
  if (typeof window === 'undefined') return;
  try {
    const trimmed: PersistedSession = {
      conversationId: session.conversationId,
      messages: session.messages.slice(-MAX_STORED_MESSAGES),
      meetings: session.meetings.slice(0, MAX_STORED_MEETINGS),
    };
    if (
      !trimmed.conversationId &&
      trimmed.messages.length === 0 &&
      trimmed.meetings.length === 0
    ) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    }
  } catch {
    // Ignore storage quota or private-mode security errors
  }
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export function getPersistedSessionSnapshot(): PersistedSession {
  if (typeof window === 'undefined') return EMPTY_SESSION;
  if (cachedSession === null) {
    cachedSession = readFromStorage();
  }
  return cachedSession;
}

export function getServerSessionSnapshot(): PersistedSession {
  return EMPTY_SESSION;
}

export function subscribePersistedSession(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      cachedSession = readFromStorage();
      notify();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

export function updatePersistedSession(
  updater: (prev: PersistedSession) => PersistedSession,
) {
  const prev = getPersistedSessionSnapshot();
  const next = updater(prev);
  cachedSession = {
    conversationId: next.conversationId,
    messages: next.messages.slice(-MAX_STORED_MESSAGES),
    meetings: next.meetings.slice(0, MAX_STORED_MEETINGS),
  };
  writeToStorage(cachedSession);
  notify();
}

export function clearPersistedSession() {
  cachedSession = EMPTY_SESSION;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  notify();
}
