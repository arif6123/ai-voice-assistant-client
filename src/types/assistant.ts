export interface MeetingRecord {
  id: string;
  clientName: string;
  clientEmail: string;
  companyName?: string;
  preferredDate: string;
  preferredTime: string;
  timezone?: string;
  projectTopic: string;
  notes?: string;
  status: 'PENDING_LINK' | 'LINK_SENT' | 'CANCELLED';
  source: 'voice' | 'chat' | 'manual';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  meeting?: MeetingRecord;
}

export type VoiceCallStatus = 'idle' | 'connecting' | 'connected' | 'error';
