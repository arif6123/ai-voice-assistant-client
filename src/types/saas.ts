export type GeminiVoiceName =
  | 'Aoede'
  | 'Kore'
  | 'Zephyr'
  | 'Leda'
  | 'Puck'
  | 'Charon'
  | 'Fenrir'
  | 'Orus';

export interface VoiceOption {
  name: GeminiVoiceName;
  gender: 'Female' | 'Male';
  tone: string;
  recommendedFor: string;
}

export interface CompanyServiceItem {
  id: string;
  name: string;
  timeline: string;
  description: string;
}

export interface CompanyFaqItem {
  id: string;
  question: string;
  answer: string;
}

export type WeekdayCode = 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export type EmailDeliveryMode = 'platform' | 'custom_smtp';

export interface CompanyAssistantConfig {
  id: string;
  brandName: string;
  slug: string;
  publicKey: string;
  voiceName: GeminiVoiceName;
  websiteUrl: string;
  companySummary: string;
  location: string;
  workingHours: string;
  contactEmail: string;
  contactPhone: string;
  timezone: string;
  bookingEnabled: boolean;
  bookingDays: WeekdayCode[];
  bookingStartTime: string;
  bookingEndTime: string;
  bookingDurationMinutes: 15 | 30 | 45 | 60;
  staticMeetingUrl: string;
  emailMode: EmailDeliveryMode;
  notificationEmail: string;
  smtpHost: string;
  smtpPort: string;
  smtpUser: string;
  smtpPassword: string;
  hasSmtpPassword?: boolean;
  compiledPromptLength?: number;
  allowedDomains: string[];
  services: CompanyServiceItem[];
  faqs: CompanyFaqItem[];
  aiRules: string[];
  extraNotes: string;
  isActive: boolean;
}

export interface PublicAssistantMeta {
  id: string;
  brandName: string;
  slug: string;
  voiceName: GeminiVoiceName;
  bookingEnabled: boolean;
  bookingDurationMinutes: number;
  timezone: string;
  isActive: boolean;
  allowedDomains?: string[];
}

export interface DashboardConversation {
  id: string;
  channel: 'VOICE' | 'CHAT' | 'HYBRID';
  status: 'ACTIVE' | 'ENDED';
  visitorName: string | null;
  visitorEmail: string | null;
  interestedTopic: string;
  summary: string;
  messageCount: number;
  createdAt: string;
}

export interface DashboardMeeting {
  id: string;
  clientName: string;
  clientEmail: string;
  topic: string;
  date: string;
  time: string;
  timezone: string;
  status: 'Confirmed' | 'Pending Link';
  meetingLink?: string;
}

export interface AdminTenantRow {
  id: string;
  companyName: string;
  ownerEmail: string;
  slug: string;
  voiceName: GeminiVoiceName;
  plan: 'Free Beta' | 'Starter' | 'Pro' | 'Business';
  billingCycle: 'Monthly' | 'Quarterly' | 'Yearly';
  voiceMinutesUsed: number;
  voiceMinutesLimit: number;
  chatMessagesUsed: number;
  chatMessagesLimit: number;
  meetingsBooked: number;
  status: 'Active' | 'Suspended';
}
