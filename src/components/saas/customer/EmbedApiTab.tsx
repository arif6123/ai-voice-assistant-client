'use client';

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/cn';

interface EmbedApiTabProps {
  slug: string;
  publicKey: string;
}

interface TocChild {
  id: string;
  label: string;
}

interface TocSection {
  id: string;
  label: string;
  children?: readonly TocChild[];
}

const DOC_TOC: readonly TocSection[] = [
  {
    id: 'doc-overview',
    label: 'Overview & Credentials',
    children: [{ id: 'doc-credentials', label: 'Live Credentials' }],
  },
  {
    id: 'doc-widget',
    label: 'Floating Website Widget',
    children: [
      { id: 'doc-widget-install', label: 'Quick Install' },
      { id: 'doc-widget-wordpress', label: 'WordPress' },
      { id: 'doc-widget-shopify', label: 'Shopify' },
      { id: 'doc-widget-webflow', label: 'Webflow & Wix' },
      { id: 'doc-widget-nextjs', label: 'Next.js & React' },
      { id: 'doc-widget-customize', label: 'Customization' },
    ],
  },
  {
    id: 'doc-hosted',
    label: 'Hosted Shareable Link',
    children: [
      { id: 'doc-hosted-url', label: 'Live Receptionist URL' },
      { id: 'doc-hosted-social', label: 'Social Media Bios' },
      { id: 'doc-hosted-messaging', label: 'Email & WhatsApp' },
      { id: 'doc-hosted-qr', label: 'QR Code & Front Desk' },
    ],
  },
  {
    id: 'doc-api',
    label: 'Developer API',
    children: [
      { id: 'doc-api-auth', label: 'Base URLs & Auth' },
      { id: 'doc-api-metadata', label: 'Assistant Metadata' },
      { id: 'doc-api-chat', label: 'Text Chat REST API' },
      { id: 'doc-api-voice', label: 'Real-Time Voice WS' },
      { id: 'doc-api-booking', label: 'White-Label Booking' },
    ],
  },
];

const ALL_HEADING_IDS = DOC_TOC.flatMap((section) => [
  section.id,
  ...(section.children?.map((child) => child.id) ?? []),
]);

function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-[5px] bg-[var(--pill-bg)] border border-[var(--glass-border)] px-1.5 py-0.5 font-mono text-[12.5px] text-[var(--text-primary)]">
      {children}
    </code>
  );
}

function DocCodeBlock({
  id,
  label,
  code,
  copiedId,
  onCopy,
}: {
  id: string;
  label?: string;
  code: string;
  copiedId: string | null;
  onCopy: (id: string, value: string, copyLabel: string) => void;
}) {
  const isCopied = copiedId === id;

  return (
    <div className="rounded-xl bg-[#18181B] border border-[#27272A] text-[#F4F4F5] overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-white/[0.08] bg-white/[0.02]">
        <span className="font-mono text-[11.5px] text-zinc-400 truncate">
          {label ?? 'code'}
        </span>
        <button
          type="button"
          onClick={() => onCopy(id, code, label ?? 'Snippet')}
          aria-label={`Copy ${label ?? 'snippet'}`}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          {isCopied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-[12.5px] font-mono leading-[1.65] overflow-x-auto text-zinc-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function TocList({
  activeId,
  onJump,
}: {
  activeId: string;
  onJump: (id: string) => void;
}) {
  return (
    <ul className="border-l border-[var(--glass-border)] space-y-0.5">
      {DOC_TOC.map((section) => {
        const isParentActive = activeId === section.id;
        const isChildActive =
          section.children?.some((child) => child.id === activeId) ?? false;

        return (
          <li key={section.id} className="space-y-0.5">
            <button
              type="button"
              onClick={() => onJump(section.id)}
              aria-current={isParentActive ? 'location' : undefined}
              className={cn(
                'block w-full text-left -ml-px border-l-2 pl-3.5 py-1.5 text-[13px] leading-snug transition-colors cursor-pointer',
                isParentActive
                  ? 'border-brand text-brand-accent font-medium'
                  : isChildActive
                    ? 'border-transparent text-[var(--text-primary)] font-medium hover:text-brand-accent'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              {section.label}
            </button>

            {section.children && section.children.length > 0 && (
              <ul className="space-y-0.5 pb-1">
                {section.children.map((child) => {
                  const active = activeId === child.id;
                  return (
                    <li key={child.id}>
                      <button
                        type="button"
                        onClick={() => onJump(child.id)}
                        aria-current={active ? 'location' : undefined}
                        className={cn(
                          'block w-full text-left -ml-px border-l-2 pl-6 py-1 text-[12.5px] leading-snug transition-colors cursor-pointer',
                          active
                            ? 'border-brand text-brand-accent font-medium'
                            : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                        )}
                      >
                        {child.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function EmbedApiTabComponent({ slug, publicKey }: EmbedApiTabProps) {
  const toast = useToast();
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string>('doc-overview');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const apiBase = 'https://api-voice.velotexa.com';
  const wsBase = 'wss://api-voice.velotexa.com';
  const webBase = 'https://voice.velotexa.com';
  const hostedUrl = `${webBase}/a/${slug}`;
  const embedScript = `<script src="${webBase}/embed.js" data-key="${publicKey}" async></script>`;
  const customEmbedScript = `<script\n  src="${webBase}/embed.js"\n  data-key="${publicKey}"\n  data-position="left"\n  data-color="#EA580C"\n  async\n></script>`;
  const nextJsSnippet = `import Script from 'next/script';\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang="en">\n      <body>\n        {children}\n        <Script\n          src="${webBase}/embed.js"\n          data-key="${publicKey}"\n          strategy="afterInteractive"\n        />\n      </body>\n    </html>\n  );\n}`;

  const metadataCurl = `curl "${apiBase}/api/public/assistant/${publicKey}"`;
  const metadataResponse = JSON.stringify(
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
  );

  const chatRequest = JSON.stringify(
    {
      assistantKey: publicKey,
      conversationId: 'optional_previous_conversation_id',
      message: 'What services do you offer and how can I book a call?',
    },
    null,
    2,
  );
  const chatResponse = JSON.stringify(
    {
      conversationId: 'cm9a1b2c3...',
      channel: 'CHAT',
      reply:
        'We offer custom web and mobile development. Would you like to book a free discovery call?',
      uiAction: { type: 'SHOW_BOOKING_FORM' },
    },
    null,
    2,
  );
  const chatCurl = `curl -X POST "${apiBase}/api/chat" \\\n  -H "Content-Type: application/json" \\\n  -d '{"assistantKey":"${publicKey}","message":"What services do you offer?"}'`;

  const voiceEndpoint = `${wsBase}/ws/voice?assistantKey=${publicKey}`;
  const voiceClientEvents = JSON.stringify(
    {
      sendMicAudio: { type: 'audio', data: '<base64_pcm_16khz>' },
      sendTextMessage: { type: 'text', text: 'Hello!' },
      hangUp: { type: 'end' },
    },
    null,
    2,
  );
  const voiceServerEvents = JSON.stringify(
    {
      ready: { type: 'ready', conversationId: 'cm9a1b2c3...' },
      audioReply: {
        type: 'audio',
        data: '<base64_pcm_24khz>',
        mimeType: 'audio/pcm;rate=24000',
      },
      liveTranscript: {
        type: 'transcript',
        role: 'assistant',
        text: 'Hello! How can I help?',
      },
    },
    null,
    2,
  );

  const bookingEndpoints = `GET  ${apiBase}/api/meetings/slots?date=2026-12-28&assistantKey=${publicKey}\nPOST ${apiBase}/api/meetings`;
  const bookingRequest = JSON.stringify(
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
  );
  const bookingResponse = JSON.stringify(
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
  );

  const fullMarkdown = useMemo(
    () => `# Velotexa Voice — Embed & API Guide

> Public Key (\`assistantKey\`): \`${publicKey}\`
> Hosted URL: ${hostedUrl}
> REST API Base: ${apiBase}
> WebSocket Base: ${wsBase}

You only need **one** of the three integration methods below to launch your AI receptionist.

---

## Floating Website Widget

### Quick Install
1. Add your website domain under **Assistant Setup → Security**.
2. Paste this script tag right before the closing \`</body>\` tag:

\`\`\`html
${embedScript}
\`\`\`

### WordPress
Install **WPCode**, go to **Code Snippets → Header & Footer**, paste the script into **Footer**, and save.

### Shopify
Go to **Online Store → Themes → Edit code**, open \`theme.liquid\`, paste the script right above \`</body>\`, and save.

### Webflow & Wix
Go to **Site Settings → Custom Code**, paste the script into **Footer Code (before \`</body>\`)**, and publish.

### Next.js & React
\`\`\`tsx
${nextJsSnippet}
\`\`\`

### Customization
- \`data-key\` (required): Your public assistant key (\`${publicKey}\`).
- \`data-position\` (optional): \`"right"\` (default) or \`"left"\`.
- \`data-color\` (optional): Hex color for the floating launcher button (default \`"#EA580C"\`).

\`\`\`html
${customEmbedScript}
\`\`\`

---

## Hosted Shareable Link

Share this hosted full-screen receptionist page with zero coding:

\`\`\`text
${hostedUrl}
\`\`\`

- **Social Media Bios:** Add to Facebook, Instagram, or LinkedIn profiles.
- **Email & WhatsApp:** Paste into email signatures, proposals, or WhatsApp Business greetings.
- **QR Code & Front Desk:** Generate a QR code for business cards, brochures, or reception desks.

---

## Developer API

### Base URLs & Auth
- REST API: \`${apiBase}\`
- WebSocket: \`${wsBase}\`
- Pass your public key as \`assistantKey\`. Origin protection uses your Allowed Website Domains.

### Assistant Metadata
\`\`\`bash
${metadataCurl}
\`\`\`

\`\`\`json
${metadataResponse}
\`\`\`

### Text Chat REST API
\`POST ${apiBase}/api/chat\`

\`\`\`bash
${chatCurl}
\`\`\`

Request body:
\`\`\`json
${chatRequest}
\`\`\`

Response (\`201 Created\`):
\`\`\`json
${chatResponse}
\`\`\`

### Real-Time Voice WebSocket
\`${voiceEndpoint}\` (optional \`&conversationId=<id>\` to continue a text chat with full memory).

Client → Server:
\`\`\`json
${voiceClientEvents}
\`\`\`

Server → Client:
\`\`\`json
${voiceServerEvents}
\`\`\`

### White-Label Booking API
\`\`\`text
${bookingEndpoints}
\`\`\`

Request body:
\`\`\`json
${bookingRequest}
\`\`\`

Response (\`201 Created\`):
\`\`\`json
${bookingResponse}
\`\`\`
`,
    [
      apiBase,
      bookingEndpoints,
      bookingRequest,
      bookingResponse,
      chatCurl,
      chatRequest,
      chatResponse,
      customEmbedScript,
      embedScript,
      hostedUrl,
      metadataCurl,
      metadataResponse,
      nextJsSnippet,
      publicKey,
      voiceClientEvents,
      voiceEndpoint,
      voiceServerEvents,
      wsBase,
    ],
  );

  const handleCopy = useCallback(
    (id: string, value: string, label: string) => {
      void navigator.clipboard?.writeText(value);
      setCopiedId(id);
      toast.success(`${label} copied to clipboard.`);
      setTimeout(() => setCopiedId(null), 1800);
    },
    [toast],
  );

  const jumpTo = useCallback((id: string) => {
    setActiveId(id);
    setMobileTocOpen(false);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  useEffect(() => {
    const scrollRoot = rootRef.current?.closest('main') ?? null;
    const targets = ALL_HEADING_IDS.map((id) =>
      document.getElementById(id),
    ).filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        root: scrollRoot,
        rootMargin: '-8% 0px -75% 0px',
        threshold: 0,
      },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className="flex flex-col xl:flex-row gap-10 xl:gap-14 items-start w-full max-w-[1120px]"
    >
      {/* Left Editorial Documentation Column */}
      <article className="flex-1 min-w-0 w-full max-w-[780px] space-y-12 pb-16">
        {/* SECTION 1: Overview & Credentials */}
        <section id="doc-overview" className="scroll-mt-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-[28px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-tight">
              Embed &amp; API
            </h2>

            <button
              type="button"
              onClick={() =>
                handleCopy('copy-markdown', fullMarkdown, 'Markdown documentation')
              }
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--glass-border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] hover:border-[var(--glass-border-hover)] hover:bg-[var(--pill-bg)] transition-colors cursor-pointer shrink-0"
            >
              {copiedId === 'copy-markdown' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Copied markdown</span>
                </>
              ) : (
                <>
                  <FileText className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>Copy markdown</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">
            Connect your company AI receptionist to any website, shareable link,
            or custom application using your public key{' '}
            <InlineCode>{publicKey}</InlineCode>. You only need{' '}
            <strong className="text-[var(--text-primary)] font-medium">
              one
            </strong>{' '}
            of the three integration methods below — origin security is enforced
            automatically from your Allowed Website Domains.
          </p>

          {/* Mobile / Tablet Collapsible On This Page */}
          <div className="xl:hidden rounded-xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileTocOpen((prev) => !prev)}
              aria-expanded={mobileTocOpen}
              className="w-full flex items-center justify-between gap-2 px-4 py-3 text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] cursor-pointer"
            >
              <span>On this page</span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'h-4 w-4 text-[var(--text-muted)] transition-transform duration-150',
                  mobileTocOpen && 'rotate-180',
                )}
              />
            </button>
            {mobileTocOpen && (
              <div className="px-4 pb-4 pt-1 border-t border-[var(--dash-divider)]">
                <TocList activeId={activeId} onJump={jumpTo} />
              </div>
            )}
          </div>

          {/* HINT Callout (Reference-Style Left-Accented Callout) */}
          <div className="rounded-xl border border-brand-border bg-brand-soft/65 border-l-[3px] border-l-brand px-5 py-4 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-accent">
              Hint
            </p>
            <p className="text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
              Want to test your receptionist before embedding? Open your{' '}
              <Link
                href={`/a/${slug}`}
                target="_blank"
                className="font-medium text-brand-accent hover:underline"
              >
                live hosted receptionist
              </Link>{' '}
              to try voice calls, chat handoff, and white-label meeting booking
              instantly — no setup required.
            </p>
          </div>

          {/* Live Credentials Hairline Table */}
          <div id="doc-credentials" className="scroll-mt-6 pt-2 space-y-3">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Live Credentials
            </h3>
            <div className="border-t border-b border-[var(--glass-border)] divide-y divide-[var(--dash-divider)] text-[13.5px]">
              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[var(--text-muted)] sm:w-44 shrink-0">
                  Public Key
                </span>
                <div className="flex items-center justify-between sm:justify-end gap-3 flex-1 min-w-0">
                  <code className="font-mono text-[12.5px] text-[var(--text-primary)] truncate">
                    {publicKey}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy('cred-key', publicKey, 'Public Key')}
                    aria-label="Copy public key"
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--text-secondary)] hover:text-brand-accent cursor-pointer shrink-0"
                  >
                    {copiedId === 'cred-key' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedId === 'cred-key' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[var(--text-muted)] sm:w-44 shrink-0">
                  Hosted URL
                </span>
                <div className="flex items-center justify-between sm:justify-end gap-3 flex-1 min-w-0">
                  <code className="font-mono text-[12.5px] text-[var(--text-primary)] truncate">
                    /a/{slug}
                  </code>
                  <Link
                    href={`/a/${slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-accent hover:underline shrink-0"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[var(--text-muted)] sm:w-44 shrink-0">
                  API Base URL
                </span>
                <div className="flex items-center justify-between sm:justify-end gap-3 flex-1 min-w-0">
                  <code className="font-mono text-[12.5px] text-[var(--text-primary)] truncate">
                    {apiBase}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy('cred-api', apiBase, 'API Base URL')}
                    aria-label="Copy API Base URL"
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--text-secondary)] hover:text-brand-accent cursor-pointer shrink-0"
                  >
                    {copiedId === 'cred-api' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedId === 'cred-api' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Floating Website Widget */}
        <section
          id="doc-widget"
          className="scroll-mt-6 border-t border-[var(--glass-border)] pt-10 space-y-8"
        >
          <div className="space-y-2.5">
            <h2 className="text-[23px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Floating Website Widget
            </h2>
            <p className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">
              Add a floating microphone launcher button to any existing website
              with one line of HTML. Clicking the button opens your live voice
              and chat receptionist inside an isolated iframe panel.
            </p>
          </div>

          {/* Quick Install */}
          <div id="doc-widget-install" className="scroll-mt-6 space-y-4">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Quick Install
            </h3>
            <ol className="space-y-2 text-[14px] leading-[1.65] text-[var(--text-secondary)] list-decimal list-inside">
              <li>
                <strong className="text-[var(--text-primary)] font-medium">
                  Allow your domain:
                </strong>{' '}
                Open <strong className="text-[var(--text-primary)] font-medium">Assistant Setup → Security</strong>{' '}
                and add your website domain (for example,{' '}
                <InlineCode>yourcompany.com</InlineCode>).
              </li>
              <li>
                <strong className="text-[var(--text-primary)] font-medium">
                  Paste the embed snippet:
                </strong>{' '}
                Place the tag below right before the closing{' '}
                <InlineCode>&lt;/body&gt;</InlineCode> tag on your website.
              </li>
              <li>
                <strong className="text-[var(--text-primary)] font-medium">
                  Save and refresh:
                </strong>{' '}
                A floating microphone button appears in the bottom-right corner.
              </li>
            </ol>
            <DocCodeBlock
              id="widget-snippet"
              label="index.html"
              code={embedScript}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>

          {/* WordPress */}
          <div id="doc-widget-wordpress" className="scroll-mt-6 space-y-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              WordPress
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Install the free <strong className="text-[var(--text-primary)] font-medium">WPCode</strong>{' '}
              plugin, navigate to{' '}
              <strong className="text-[var(--text-primary)] font-medium">
                Code Snippets → Header &amp; Footer
              </strong>
              , paste the <InlineCode>embed.js</InlineCode> snippet into the{' '}
              <strong className="text-[var(--text-primary)] font-medium">Footer</strong>{' '}
              box, and click <strong className="text-[var(--text-primary)] font-medium">Save Changes</strong>.
            </p>
          </div>

          {/* Shopify */}
          <div id="doc-widget-shopify" className="scroll-mt-6 space-y-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Shopify
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Go to{' '}
              <strong className="text-[var(--text-primary)] font-medium">
                Online Store → Themes → Edit code
              </strong>
              , open <InlineCode>theme.liquid</InlineCode>, paste the script tag
              right above <InlineCode>&lt;/body&gt;</InlineCode>, and save.
            </p>
          </div>

          {/* Webflow & Wix */}
          <div id="doc-widget-webflow" className="scroll-mt-6 space-y-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Webflow &amp; Wix
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Open <strong className="text-[var(--text-primary)] font-medium">Site Settings → Custom Code</strong>,
              paste the snippet into{' '}
              <strong className="text-[var(--text-primary)] font-medium">
                Footer Code (before &lt;/body&gt;)
              </strong>
              , and publish your site.
            </p>
          </div>

          {/* Next.js & React */}
          <div id="doc-widget-nextjs" className="scroll-mt-6 space-y-3">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Next.js &amp; React
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Load the widget asynchronously inside your root layout using{' '}
              <InlineCode>next/script</InlineCode> with{' '}
              <InlineCode>strategy=&quot;afterInteractive&quot;</InlineCode>.
            </p>
            <DocCodeBlock
              id="widget-nextjs"
              label="app/layout.tsx"
              code={nextJsSnippet}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>

          {/* Customization */}
          <div id="doc-widget-customize" className="scroll-mt-6 space-y-4">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Customization
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Configure the launcher placement and brand color directly on the{' '}
              <InlineCode>&lt;script&gt;</InlineCode> tag using data attributes:
            </p>

            <div className="border-t border-b border-[var(--glass-border)] divide-y divide-[var(--dash-divider)] text-[13.5px]">
              <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <span className="sm:col-span-3">
                  <InlineCode>data-key</InlineCode>
                </span>
                <span className="sm:col-span-2 text-[var(--text-muted)]">
                  Required
                </span>
                <span className="sm:col-span-7 text-[var(--text-secondary)]">
                  Your company public key (<InlineCode>{publicKey}</InlineCode>).
                </span>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <span className="sm:col-span-3">
                  <InlineCode>data-position</InlineCode>
                </span>
                <span className="sm:col-span-2 text-[var(--text-muted)]">
                  Optional
                </span>
                <span className="sm:col-span-7 text-[var(--text-secondary)]">
                  <InlineCode>&quot;right&quot;</InlineCode> (default) or{' '}
                  <InlineCode>&quot;left&quot;</InlineCode>.
                </span>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <span className="sm:col-span-3">
                  <InlineCode>data-color</InlineCode>
                </span>
                <span className="sm:col-span-2 text-[var(--text-muted)]">
                  Optional
                </span>
                <span className="sm:col-span-7 text-[var(--text-secondary)]">
                  Any hex color for the launcher button (defaults to{' '}
                  <InlineCode>&quot;#EA580C&quot;</InlineCode>).
                </span>
              </div>
            </div>

            <DocCodeBlock
              id="widget-custom"
              label="customized-embed.html"
              code={customEmbedScript}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>
        </section>

        {/* SECTION 3: Hosted Shareable Link */}
        <section
          id="doc-hosted"
          className="scroll-mt-6 border-t border-[var(--glass-border)] pt-10 space-y-8"
        >
          <div className="space-y-2.5">
            <h2 className="text-[23px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Hosted Shareable Link
            </h2>
            <p className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">
              No website or coding required. Velotexa Voice hosts a dedicated
              full-screen voice and chat receptionist page for your company
              automatically.
            </p>
          </div>

          <div id="doc-hosted-url" className="scroll-mt-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                Live Receptionist URL
              </h3>
              <Link
                href={`/a/${slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-accent hover:underline"
              >
                <span>Open live page</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <DocCodeBlock
              id="hosted-url"
              label="hosted-url.txt"
              code={hostedUrl}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>

          <div id="doc-hosted-social" className="scroll-mt-6 space-y-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Social Media Bios
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Place your hosted link in your Facebook page, Instagram bio, or
              LinkedIn profile so visitors can ask questions or book a discovery
              call 24/7 directly from mobile.
            </p>
          </div>

          <div id="doc-hosted-messaging" className="scroll-mt-6 space-y-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Email &amp; WhatsApp
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Paste the URL in your email signature, sales proposals, or
              WhatsApp Business welcome message to let leads speak with your
              assistant before your next call.
            </p>
          </div>

          <div id="doc-hosted-qr" className="scroll-mt-6 space-y-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              QR Code &amp; Front Desk
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Convert your hosted URL into a QR code for business cards, printed
              brochures, or physical reception desks so walk-in visitors can open
              it instantly.
            </p>
          </div>
        </section>

        {/* SECTION 4: Developer API */}
        <section
          id="doc-api"
          className="scroll-mt-6 border-t border-[var(--glass-border)] pt-10 space-y-8"
        >
          <div className="space-y-2.5">
            <h2 className="text-[23px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Developer API
            </h2>
            <p className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">
              Build your own custom chat, voice, or booking interface inside any
              web or mobile application by calling your tenant’s REST and
              WebSocket endpoints directly.
            </p>
          </div>

          {/* Base URLs & Auth */}
          <div id="doc-api-auth" className="scroll-mt-6 space-y-3">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Base URLs &amp; Auth
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Public visitor endpoints require no secret backend token — pass
              your <InlineCode>assistantKey</InlineCode> and restrict origins
              in <strong className="text-[var(--text-primary)] font-medium">Assistant Setup → Security</strong>.
            </p>
            <div className="border-t border-b border-[var(--glass-border)] divide-y divide-[var(--dash-divider)] text-[13.5px]">
              <div className="py-3 flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="text-[var(--text-muted)] sm:w-44 shrink-0">
                  REST Base URL
                </span>
                <code className="font-mono text-[12.5px] text-[var(--text-primary)]">
                  {apiBase}
                </code>
              </div>
              <div className="py-3 flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="text-[var(--text-muted)] sm:w-44 shrink-0">
                  WebSocket Base
                </span>
                <code className="font-mono text-[12.5px] text-[var(--text-primary)]">
                  {wsBase}
                </code>
              </div>
              <div className="py-3 flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="text-[var(--text-muted)] sm:w-44 shrink-0">
                  Public Key
                </span>
                <code className="font-mono text-[12.5px] text-[var(--text-primary)]">
                  {publicKey}
                </code>
              </div>
            </div>
          </div>

          {/* Assistant Metadata */}
          <div id="doc-api-metadata" className="scroll-mt-6 space-y-4">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Assistant Metadata
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Fetch public receptionist metadata on startup with{' '}
              <InlineCode>GET /api/public/assistant/{'{key}'}</InlineCode>.
            </p>
            <DocCodeBlock
              id="api-metadata-curl"
              label="curl"
              code={metadataCurl}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <DocCodeBlock
              id="api-metadata-res"
              label="200 OK — JSON"
              code={metadataResponse}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>

          {/* Text Chat REST API */}
          <div id="doc-api-chat" className="scroll-mt-6 space-y-4">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Text Chat REST API
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Send a message via <InlineCode>POST /api/chat</InlineCode>. Omit{' '}
              <InlineCode>conversationId</InlineCode> on the first turn, then
              pass the returned <InlineCode>conversationId</InlineCode> on every
              follow-up message to keep full memory.
            </p>
            <DocCodeBlock
              id="api-chat-curl"
              label="curl"
              code={chatCurl}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <DocCodeBlock
              id="api-chat-req"
              label="Request Body — application/json"
              code={chatRequest}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <DocCodeBlock
              id="api-chat-res"
              label="201 Created — JSON"
              code={chatResponse}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>

          {/* Real-Time Voice WebSocket */}
          <div id="doc-api-voice" className="scroll-mt-6 space-y-4">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Real-Time Voice WS
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Stream 16 kHz base64 PCM microphone audio and play incoming 24 kHz
              PCM audio replies. Append{' '}
              <InlineCode>&amp;conversationId=&lt;id&gt;</InlineCode> to resume
              an existing text chat with shared context.
            </p>
            <DocCodeBlock
              id="api-voice-url"
              label="WebSocket Endpoint"
              code={voiceEndpoint}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <DocCodeBlock
              id="api-voice-client"
              label="Client → Server Events"
              code={voiceClientEvents}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <DocCodeBlock
              id="api-voice-server"
              label="Server → Client Events"
              code={voiceServerEvents}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>

          {/* White-Label Booking API */}
          <div id="doc-api-booking" className="scroll-mt-6 space-y-4">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              White-Label Booking
            </h3>
            <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              Query open time slots based on your company schedule and submit
              bookings. The server prevents double-booking and sends a
              company-branded <InlineCode>invite.ics</InlineCode> email
              confirmation.
            </p>
            <DocCodeBlock
              id="api-booking-urls"
              label="Endpoints"
              code={bookingEndpoints}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <DocCodeBlock
              id="api-booking-req"
              label="POST /api/meetings — Request Body"
              code={bookingRequest}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
            <DocCodeBlock
              id="api-booking-res"
              label="201 Created — JSON"
              code={bookingResponse}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          </div>
        </section>
      </article>

      {/* Sticky Right-Hand Nested "ON THIS PAGE" Table of Contents */}
      <aside
        aria-label="On this page"
        className="hidden xl:block w-[248px] shrink-0 sticky top-2 self-start max-h-[calc(100dvh-104px)] overflow-y-auto no-scrollbar pb-8"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] mb-3">
          On this page
        </p>
        <TocList activeId={activeId} onJump={jumpTo} />
      </aside>
    </div>
  );
}

const EmbedApiTab = memo(EmbedApiTabComponent);
export default EmbedApiTab;
