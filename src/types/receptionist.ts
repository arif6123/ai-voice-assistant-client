export type OrbState =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'thinking';

export interface TranscriptMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface BookedMeeting {
  id: string;
  title: string;
  date: string;
  time: string;
  timezone?: string;
  attendeeEmail?: string;
  meetingLink?: string;
  status: 'Confirmed' | 'Pending Link';
}

export interface ReceptionistCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onMute?: (muted: boolean) => void;
  onSelectSuggestion?: (prompt: string) => void;
  onSendText?: (text: string) => void;
  onRetry?: () => void;
}
