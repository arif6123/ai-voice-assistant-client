'use client';

import { memo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  Terminal,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/cn';

interface EmbedApiTabProps {
  slug: string;
  publicKey: string;
}

type IntegrationOption = 'widget' | 'hosted' | 'api';
type ApiDocSectionId = 'overview' | 'chat-api' | 'voice-ws' | 'booking-api';

interface ApiDocSection {
  id: ApiDocSectionId;
  navLabel: string;
  title: string;
  description: string;
  endpointLine: string;
  headersBlock?: string;
  bodyLabel?: string;
  bodyBlock?: string;
  responseLabel?: string;
  responseBlock?: string;
  rawCopy: string;
}

function EmbedApiTabComponent({ slug, publicKey }: EmbedApiTabProps) {
  const toast = useToast();
  const [selectedOption, setSelectedOption] =
    useState<IntegrationOption>('widget');
  const [activeApiId, setActiveApiId] = useState<ApiDocSectionId>('overview');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const apiBase = 'https://api-voice.velotexa.com';
  const webBase = 'https://voice.velotexa.com';
  const hostedUrl = `${webBase}/a/${slug}`;
  const embedScript = `<script src="${webBase}/embed.js" data-key="${publicKey}" async></script>`;

  const apiSections: ApiDocSection[] = [
    {
      id: 'overview',
      navLabel: 'How to Use Our API',
      title: 'How to Use Our API (Quick Start)',
      description:
        'Use our Developer API if you want to build your own custom chat/voice UI inside a web or mobile app. Every request identifies your company using your Public Key (assistantKey). No secret backend key is needed for public visitor endpoints — security is enforced automatically via your Allowed Website Domains.',
      endpointLine: `Base REST URL: ${apiBase}\nBase WebSocket: wss://api-voice.velotexa.com`,
      headersBlock: `- Public Key (assistantKey): ${publicKey}\n- Allowed Origins: Configured in Assistant Setup -> Security`,
      bodyLabel: '1. Verify Assistant Metadata (Optional Startup Check):',
      bodyBlock: `GET ${apiBase}/api/public/assistant/${publicKey}`,
      responseLabel: 'Response (200 OK):',
      responseBlock: JSON.stringify(
        {
          id: 'ast_...',
          brandName: 'Your Company',
          slug,
          voiceName: 'Aoede',
          bookingEnabled: true,
          timezone: 'Asia/Dhaka',
          isActive: true,
        },
        null,
        2,
      ),
      rawCopy: `curl "${apiBase}/api/public/assistant/${publicKey}"`,
    },
    {
      id: 'chat-api',
      navLabel: 'Text Chat REST API',
      title: 'Text Chat API',
      description:
        'Send a visitor text message and receive an instant AI reply grounded in your company knowledge. On the first message, omit conversationId. Pass the returned conversationId on every follow-up message so the AI remembers the full conversation.',
      endpointLine: `POST ${apiBase}/api/chat`,
      headersBlock: `- Content-Type: application/json`,
      bodyLabel: 'Request Body:',
      bodyBlock: JSON.stringify(
        {
          assistantKey: publicKey,
          conversationId: 'optional_previous_conversation_id',
          message: 'What services do you offer and how can I book a call?',
        },
        null,
        2,
      ),
      responseLabel: 'Response (201 Created):',
      responseBlock: JSON.stringify(
        {
          conversationId: 'cm9a1b2c3...',
          channel: 'CHAT',
          reply: 'We offer custom web and mobile development. Would you like to book a free discovery call?',
          uiAction: { type: 'SHOW_BOOKING_FORM' },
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
        'Connect directly over WebSocket for ~1-second live speech-to-speech calls. Stream 16 kHz base64 PCM audio chunks from the user microphone and play incoming 24 kHz PCM audio chunks. Pass &conversationId=... to continue an existing text chat with full memory.',
      endpointLine: `WSS wss://api-voice.velotexa.com/ws/voice?assistantKey=${publicKey}`,
      headersBlock: `- Optional query param: &conversationId=<id> (resumes previous text chat)`,
      bodyLabel: 'Client -> Server Messages:',
      bodyBlock: JSON.stringify(
        {
          sendMicAudio: { type: 'audio', data: '<base64_pcm_16khz>' },
          sendTextMessage: { type: 'text', text: 'Hello!' },
          hangUp: { type: 'end' },
        },
        null,
        2,
      ),
      responseLabel: 'Server -> Client Events:',
      responseBlock: JSON.stringify(
        {
          ready: { type: 'ready', conversationId: 'cm9a1b2c3...' },
          audioReply: { type: 'audio', data: '<base64_pcm_24khz>', mimeType: 'audio/pcm;rate=24000' },
          liveTranscript: { type: 'transcript', role: 'assistant', text: 'Hello! How can I help?' },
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
        'Fetch live open time slots based on your company schedule (automatically excluding already-booked slots) and submit a booking. The server saves the meeting, prevents double-booking, and emails a company-branded invite.ics confirmation.',
      endpointLine: `GET  ${apiBase}/api/meetings/slots?date=2026-12-28&assistantKey=${publicKey}\nPOST ${apiBase}/api/meetings`,
      headersBlock: `- Content-Type: application/json`,
      bodyLabel: 'POST /api/meetings Request Body:',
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
      responseLabel: 'Response (201 Created):',
      responseBlock: JSON.stringify(
        {
          meeting: {
            id: 'mtg_...',
            title: 'Discovery Call',
            date: '2026-12-28',
            time: '11:00 AM',
            status: 'Confirmed',
          },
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

  const jumpToApi = (id: ApiDocSectionId) => {
    setActiveApiId(id);
    const el = document.getElementById(`doc-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const OPTIONS: {
    id: IntegrationOption;
    step: string;
    title: string;
    audience: string;
    tag: string;
    icon: typeof Code2;
  }[] = [
    {
      id: 'widget',
      step: 'Way 1',
      title: 'Floating Website Widget',
      audience: 'Best for websites (copy & paste 1 line)',
      tag: 'Easiest',
      icon: Code2,
    },
    {
      id: 'hosted',
      step: 'Way 2',
      title: 'Hosted Shareable Link',
      audience: 'Best for social media, email & QR (no website needed)',
      tag: 'No Code',
      icon: Globe,
    },
    {
      id: 'api',
      step: 'Way 3',
      title: 'Developer API',
      audience: 'Best for developers building custom UIs or mobile apps',
      tag: 'REST & WS',
      icon: Terminal,
    },
  ];

  const credentialsCard = (
    <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] p-4 space-y-3">
      <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
        Your Live Credentials
      </h3>
      <div className="space-y-1">
        <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Public Key (assistantKey)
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
          Hosted Link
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
  );

  return (
    <div className="space-y-6">
      {/* Clear 3-Way Choice Banner */}
      <div className="space-y-3">
        <p className="text-[13.5px] text-[var(--text-secondary)]">
          Choose <strong>one</strong> of the 3 ways below to launch your AI
          receptionist — you do <strong>not</strong> need to set up all three.
        </p>

        <div
          role="tablist"
          aria-label="Choose one integration method"
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          {OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = selectedOption === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedOption(opt.id)}
                className={cn(
                  'flex flex-col gap-2 rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer',
                  active
                    ? 'border-brand bg-brand-soft'
                    : 'border-[var(--glass-border)] bg-[var(--surface-elevated)] hover:border-brand/45',
                )}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                        active
                          ? 'bg-brand text-white'
                          : 'bg-[var(--pill-bg)] text-[var(--text-secondary)]',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        {opt.step}
                      </p>
                      <p className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                        {opt.title}
                      </p>
                    </div>
                  </div>
                  <Badge variant="soft" tone={active ? 'brand' : 'neutral'}>{opt.tag}</Badge>
                </div>
                <p className="text-[12px] text-[var(--text-secondary)] leading-snug">
                  {opt.audience}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* WAY 1: FLOATING WEBSITE WIDGET */}
      {selectedOption === 'widget' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            <section className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
              <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--glass-border)]">
                <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                  Step-by-Step: Add Floating Widget to Your Website
                </h2>
                <Badge variant="soft" tone="brand">Takes 1 Minute</Badge>
              </div>
              <div className="p-5 space-y-5">
                <ol className="space-y-2.5 text-[13.5px] text-[var(--text-secondary)] list-decimal list-inside">
                  <li>
                    <strong className="text-[var(--text-primary)]">
                      Allow your domain:
                    </strong>{' '}
                    Go to <strong>Assistant Setup → Security</strong> and add
                    your website domain (for example,{' '}
                    <code>yourcompany.com</code>).
                  </li>
                  <li>
                    <strong className="text-[var(--text-primary)]">
                      Copy the 1-line code below:
                    </strong>{' '}
                    Click the copy icon in the top-right corner of the dark box.
                  </li>
                  <li>
                    <strong className="text-[var(--text-primary)]">
                      Paste it into your website footer:
                    </strong>{' '}
                    Save and refresh your website — a floating microphone button
                    will appear in the bottom-right corner.
                  </li>
                </ol>

                <div className="relative rounded-xl bg-[#18181B] border border-[#27272A] p-4 sm:p-5 text-[12.5px] font-mono leading-relaxed text-slate-200 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('widget', embedScript, 'Widget script')
                    }
                    aria-label="Copy widget script"
                    className="absolute top-3 right-3 h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {copiedId === 'widget' ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                  <div className="pr-10 space-y-2">
                    <p className="text-emerald-400">
                      &lt;!-- Paste before the closing &lt;/body&gt; tag --&gt;
                    </p>
                    <pre className="text-slate-100 whitespace-pre-wrap break-all">
                      {embedScript}
                    </pre>
                  </div>
                </div>

                {/* Plain-English Platform Guide for Non-Technical Owners */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5 space-y-1">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      WordPress
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      Install free <strong>WPCode</strong> plugin → Code
                      Snippets → Header &amp; Footer → paste in{' '}
                      <strong>Footer</strong> → Save.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5 space-y-1">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Shopify
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      Online Store → Themes → Edit code → open{' '}
                      <code>theme.liquid</code> → paste right above{' '}
                      <code>&lt;/body&gt;</code> → Save.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5 space-y-1">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Webflow / Wix
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      Site Settings → Custom Code → paste in{' '}
                      <strong>Footer Code (before &lt;/body&gt;)</strong> →
                      Publish.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5 space-y-1">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      HTML / Next.js / React
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      Add the script tag inside your root HTML body or Next.js{' '}
                      <code>&lt;Script strategy=&quot;afterInteractive&quot; /&gt;</code>.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
          <aside className="lg:col-span-4 space-y-4">
            {credentialsCard}
            <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] p-4 space-y-2 text-[12.5px] text-[var(--text-secondary)]">
              <p className="font-semibold text-[var(--text-primary)]">
                Optional Customizations
              </p>
              <p>
                Move button to the left side by adding{' '}
                <code>data-position=&quot;left&quot;</code>, or match your brand
                color with <code>data-color=&quot;#111827&quot;</code>.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* WAY 2: HOSTED SHAREABLE LINK */}
      {selectedOption === 'hosted' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <section className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
              <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--glass-border)]">
                <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                  Step-by-Step: Share Your Hosted Receptionist Link
                </h2>
                <Link
                  href={`/a/${slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-brand-accent hover:underline"
                >
                  <span>Open Live Page</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="p-5 space-y-5">
                <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                  No website or coding needed. We host a full-screen voice and
                  chat receptionist page for your company automatically — just
                  copy the link below and share it anywhere.
                </p>

                <div className="relative rounded-xl bg-[#18181B] border border-[#27272A] p-4 sm:p-5 text-[12.5px] font-mono leading-relaxed text-slate-200 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('hosted', hostedUrl, 'Hosted link')
                    }
                    aria-label="Copy hosted link"
                    className="absolute top-3 right-3 h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {copiedId === 'hosted' ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                  <div className="pr-10 space-y-1">
                    <p className="text-amber-300">Your Live Receptionist URL:</p>
                    <pre className="text-emerald-400 whitespace-pre-wrap break-all">
                      {hostedUrl}
                    </pre>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5 space-y-1">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Social Media Bios
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      Add to Facebook, Instagram, or LinkedIn so visitors can
                      talk to your company 24/7.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5 space-y-1">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Email &amp; WhatsApp
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      Paste in your email signature, sales proposals, or
                      WhatsApp Business greeting.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5 space-y-1">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      QR Code / Front Desk
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      Turn the link into a QR code for business cards, brochures,
                      or office reception desks.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
          <aside className="lg:col-span-4">{credentialsCard}</aside>
        </div>
      )}

      {/* WAY 3: DEVELOPER API DOCUMENTATION (2-Column Reference Layout) */}
      {selectedOption === 'api' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {apiSections.map((sec) => (
              <section
                key={sec.id}
                id={`doc-${sec.id}`}
                onMouseEnter={() => setActiveApiId(sec.id)}
                className="scroll-mt-6 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-[var(--glass-border)]">
                  <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                    {sec.title}
                  </h2>
                </div>

                <div className="p-5 space-y-4">
                  <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                    {sec.description}
                  </p>

                  <div className="relative rounded-xl bg-[#18181B] border border-[#27272A] p-4 sm:p-5 text-[12.5px] font-mono leading-relaxed text-slate-200 overflow-x-auto">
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
                          <p className="text-amber-300">Headers / Params:</p>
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

                      {sec.responseBlock && (
                        <div className="space-y-1 pt-2 border-t border-slate-800">
                          {sec.responseLabel && (
                            <p className="text-sky-300">{sec.responseLabel}</p>
                          )}
                          <pre className="text-slate-200 whitespace-pre-wrap break-all">
                            {sec.responseBlock}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
            <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--glass-border)]">
                <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  About API
                </h3>
              </div>
              <nav
                aria-label="Developer API sections"
                className="p-2 space-y-0.5"
              >
                {apiSections.map((sec) => {
                  const active = activeApiId === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => jumpToApi(sec.id)}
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

            {credentialsCard}
          </aside>
        </div>
      )}
    </div>
  );
}

const EmbedApiTab = memo(EmbedApiTabComponent);
export default EmbedApiTab;
