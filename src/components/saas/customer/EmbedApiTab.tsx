'use client';

import { memo, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/cn';

interface EmbedApiTabProps {
  slug: string;
  publicKey: string;
}

type DocSectionId =
  | 'widget'
  | 'hosted'
  | 'chat-api'
  | 'voice-ws'
  | 'booking-api';

interface DocSection {
  id: DocSectionId;
  navLabel: string;
  title: string;
  description: string;
  endpointLine: string;
  headersBlock?: string;
  bodyLabel?: string;
  bodyBlock?: string;
  rawCopy: string;
}

function EmbedApiTabComponent({ slug, publicKey }: EmbedApiTabProps) {
  const toast = useToast();
  const [activeId, setActiveId] = useState<DocSectionId>('widget');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const apiBase = 'https://api-voice.velotexa.com';
  const webBase = 'https://voice.velotexa.com';
  const hostedUrl = `${webBase}/a/${slug}`;
  const embedScript = `<script src="${webBase}/embed.js" data-key="${publicKey}" async></script>`;

  const sections: DocSection[] = [
    {
      id: 'widget',
      navLabel: 'How to Embed Floating Widget',
      title: 'Floating Website Widget',
      description:
        'Add a floating voice and chat receptionist launcher to WordPress, Shopify, Webflow, or any HTML website. Paste this single tag before the closing </body> tag. Make sure your website domain is listed under Security -> Allowed Website Domains.',
      endpointLine: `<!-- Paste before </body> -->`,
      bodyLabel: 'HTML Snippet:',
      bodyBlock: embedScript,
      rawCopy: embedScript,
    },
    {
      id: 'hosted',
      navLabel: 'How to Share Hosted Link',
      title: 'Hosted Receptionist Link',
      description:
        'Zero code required. Share your dedicated full-screen receptionist page in email signatures, proposals, social media bios, or QR codes. Visitors can talk or chat immediately with your configured voice and knowledge.',
      endpointLine: `GET ${hostedUrl}`,
      bodyLabel: 'Direct Share URL:',
      bodyBlock: hostedUrl,
      rawCopy: hostedUrl,
    },
    {
      id: 'chat-api',
      navLabel: 'Text Chat REST API',
      title: 'Text Chat API',
      description:
        'Send a visitor message to your company AI receptionist and receive a grounded reply. Pass the returned conversationId on subsequent turns to maintain shared memory across text and voice.',
      endpointLine: `POST ${apiBase}/api/chat`,
      headersBlock: `- Content-Type: application/json\n- Origin: https://your-allowed-domain.com`,
      bodyLabel: 'Request Body:',
      bodyBlock: JSON.stringify(
        {
          assistantKey: publicKey,
          conversationId: 'optional_existing_conversation_id',
          message: 'What services do you offer and how can I book a call?',
        },
        null,
        2,
      ),
      rawCopy: `curl -X POST "${apiBase}/api/chat" \\\n  -H "Content-Type: application/json" \\\n  -d '{"assistantKey":"${publicKey}","message":"What services do you offer?"}'`,
    },
    {
      id: 'voice-ws',
      navLabel: 'Real-Time Voice WebSocket',
      title: 'Real-Time Voice WebSocket API',
      description:
        'Open a bidirectional WebSocket connection for ~1-second live speech-to-speech streaming (16 kHz PCM audio in, 24 kHz PCM audio out) with automatic barge-in interruption and live transcripts.',
      endpointLine: `WSS wss://api-voice.velotexa.com/ws/voice?assistantKey=${publicKey}`,
      headersBlock: `- Optional query param: &conversationId=<existing_id> (resumes prior chat history)`,
      bodyLabel: 'Client -> Server JSON Messages:',
      bodyBlock: JSON.stringify(
        {
          audioPacket: { type: 'audio', data: '<base64_pcm_16khz>' },
          textFallback: { type: 'text', text: 'Hello!' },
          endCall: { type: 'end' },
        },
        null,
        2,
      ),
      rawCopy: `wss://api-voice.velotexa.com/ws/voice?assistantKey=${publicKey}`,
    },
    {
      id: 'booking-api',
      navLabel: 'White-Label Booking API',
      title: 'White-Label Meeting Slots & Booking API',
      description:
        'Query live available slots calculated from your company schedule (minus already-booked meetings) and create white-label bookings that automatically dispatch a company-branded invite.ics confirmation email.',
      endpointLine: `GET ${apiBase}/api/meetings/slots?date=2026-12-28&assistantKey=${publicKey}`,
      headersBlock: `- POST ${apiBase}/api/meetings\n- Content-Type: application/json`,
      bodyLabel: 'Booking Request Body:',
      bodyBlock: JSON.stringify(
        {
          assistantKey: publicKey,
          clientName: 'Nusrat Jahan',
          clientEmail: 'nusrat@example.com',
          preferredDate: '2026-12-28',
          preferredTime: '11:00 AM',
          topic: 'Discovery Call',
        },
        null,
        2,
      ),
      rawCopy: `curl "${apiBase}/api/meetings/slots?date=2026-12-28&assistantKey=${publicKey}"`,
    },
  ];

  const handleCopy = (id: string, value: string, label: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedId(id);
    toast.success(`${label} copied to clipboard.`);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const jumpTo = (id: DocSectionId) => {
    setActiveId(id);
    const el = document.getElementById(`doc-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Main Documentation Column */}
      <div className="lg:col-span-8 space-y-6">
        {sections.map((sec) => (
          <section
            key={sec.id}
            id={`doc-${sec.id}`}
            onMouseEnter={() => setActiveId(sec.id)}
            className="scroll-mt-6 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--glass-border)]">
              <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                {sec.title}
              </h2>
              {sec.id === 'hosted' && (
                <Link
                  href={`/a/${slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-brand-accent hover:underline"
                >
                  <span>Open Live Page</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            <div className="p-5 space-y-4">
              <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                {sec.description}
              </p>

              {/* High-Contrast Dark Developer Code Block */}
              <div className="relative rounded-xl bg-[#0D1526] border border-[#1E293B] p-4 sm:p-5 text-[12.5px] font-mono leading-relaxed text-slate-200 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => handleCopy(sec.id, sec.rawCopy, sec.title)}
                  aria-label={`Copy ${sec.title} snippet`}
                  className="absolute top-3 right-3 h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {copiedId === sec.id ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>

                <div className="pr-10 space-y-3">
                  <pre className="text-emerald-400 whitespace-pre-wrap break-all">
                    {sec.endpointLine}
                  </pre>

                  {sec.headersBlock && (
                    <div className="space-y-1">
                      <p className="text-amber-300">Headers:</p>
                      <pre className="text-slate-300 whitespace-pre-wrap break-all">
                        {sec.headersBlock}
                      </pre>
                    </div>
                  )}

                  {sec.bodyBlock && (
                    <div className="space-y-1">
                      {sec.bodyLabel && (
                        <p className="text-amber-300">{sec.bodyLabel}</p>
                      )}
                      <pre className="text-slate-100 whitespace-pre-wrap break-all">
                        {sec.bodyBlock}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Right Sticky Guide Sidebar */}
      <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
        <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--glass-border)]">
            <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
              About API
            </h3>
          </div>
          <nav aria-label="API documentation sections" className="p-2 space-y-0.5">
            {sections.map((sec) => {
              const active = activeId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpTo(sec.id)}
                  className={cn(
                    'w-full text-left rounded-lg px-3 py-2 text-[13px] transition-colors cursor-pointer',
                    active
                      ? 'bg-brand-soft text-brand-accent font-medium'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)]',
                  )}
                >
                  {sec.navLabel}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] p-4 space-y-3">
          <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
            Your Live Credentials
          </h3>
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Public Key
            </span>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--pill-bg)] border border-[var(--glass-border)] px-3 py-2">
              <code className="text-[12px] font-mono text-[var(--text-primary)] truncate">
                {publicKey}
              </code>
              <button
                type="button"
                onClick={() => handleCopy('cred-key', publicKey, 'Public Key')}
                aria-label="Copy Public Key"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              >
                {copiedId === 'cred-key' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Hosted Slug
            </span>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--pill-bg)] border border-[var(--glass-border)] px-3 py-2">
              <code className="text-[12px] font-mono text-[var(--text-primary)] truncate">
                /a/{slug}
              </code>
              <Link
                href={`/a/${slug}`}
                target="_blank"
                aria-label="Open Hosted Page"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

const EmbedApiTab = memo(EmbedApiTabComponent);
export default EmbedApiTab;
