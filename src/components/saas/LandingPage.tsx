'use client';

import { useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { ChevronRight } from 'lucide-react';
import HeroBeams from '@/components/saas/landing/HeroBeams';
import VoiceWorkbench from '@/components/saas/landing/VoiceWorkbench';
import { SAAS_PLANS } from '@/lib/mock-saas-data';

type BillingCycle = 'monthly' | 'quarterly' | 'yearly';
type IntegrationId = 'widget' | 'hosted' | 'api';

const NAV_LINKS = [
  { href: '/#features', label: 'Capabilities', active: true },
  { href: '/#pricing', label: 'Pricing', active: false },
  { href: '/#integrations', label: 'Integrations', active: false },
  { href: '/a/velotexa', label: 'Live Demo', active: false },
  { href: '/admin', label: 'Admin', active: false },
] as const;

const BILLING_OPTIONS: readonly { id: BillingCycle; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly (-15%)' },
  { id: 'yearly', label: 'Yearly (-30%)' },
];

const INTEGRATION_MODES: readonly {
  id: IntegrationId;
  title: string;
  desc: string;
  filename: string;
  code: string;
  note: string;
}[] = [
  {
    id: 'widget',
    title: 'Floating Widget Script',
    desc: 'Paste one line into WordPress, Shopify, Webflow, or Next.js to add a floating voice and chat launcher.',
    filename: 'index.html',
    code: `<script src="https://voice.velotexa.com/embed.js"\n  data-key="pk_live_your_key"></script>`,
    note: 'Loads asynchronously with allowed-domain origin locking.',
  },
  {
    id: 'hosted',
    title: 'Hosted Shareable Link',
    desc: 'Share a dedicated full-screen receptionist page in email signatures, proposals, or social bios.',
    filename: 'hosted-url.txt',
    code: `https://voice.velotexa.com/a/your-company`,
    note: 'Zero code required on your website.',
  },
  {
    id: 'api',
    title: 'Developer REST & WS API',
    desc: 'Connect custom frontends directly to your tenant’s REST chat and WebSocket voice endpoints.',
    filename: 'endpoints.txt',
    code: `POST /api/chat\nWSS  /ws/voice?key=pk_live_your_key`,
    note: 'JSON text chat plus 24 kHz PCM voice streaming.',
  },
];

const HALLMARK_SLOTS_SCRIPT = `
window.hallmarkSlots = (m) => {
  for (const [k, v] of Object.entries(m)) {
    const s = document.querySelector('[data-slot="' + k + '"]');
    if (!s) continue;
    const im = new Image();
    im.src = typeof v === 'string' ? v : v.src;
    im.alt = (typeof v === 'object' && v.alt) || s.dataset.alt || '';
    s.querySelectorAll(':scope > img').forEach((o) => o.remove());
    s.prepend(im);
  }
};
document.querySelectorAll('[data-slot] img').forEach((i) => {
  if (i.complete && !i.naturalWidth) i.remove();
  else i.addEventListener('error', () => i.remove(), { once: true });
});
`;

export default function LandingPage() {
  const [billing, setBilling] = useState<BillingCycle>('yearly');
  const [activeMode, setActiveMode] = useState<IntegrationId>('widget');
  const [copied, setCopied] = useState(false);

  const selectedMode =
    INTEGRATION_MODES.find((m) => m.id === activeMode) ?? INTEGRATION_MODES[0];

  const handleCopySnippet = () => {
    void navigator.clipboard?.writeText(selectedMode.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="hm-landing">
      <a className="hm-skip" href="#main">
        Skip to content
      </a>

      {/* Sticky matte-black header with centered floating pill nav */}
      <header className="hm-nav">
        <div className="hm-container hm-nav__inner">
          <Link
            href="/"
            className="hm-wordmark"
            aria-label="Velotexa Voice home"
          >
            <span className="hm-wordmark__wave" aria-hidden="true">
              <span className="hm-wordmark__bar hm-wordmark__bar--s" />
              <span className="hm-wordmark__bar hm-wordmark__bar--l" />
              <span className="hm-wordmark__bar hm-wordmark__bar--m" />
            </span>
            <span>Velotexa Voice</span>
          </Link>

          <nav className="hm-nav__pill" aria-label="Primary navigation">
            <ul className="hm-nav__links">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`hm-nav__link${link.active ? ' hm-nav__link--active' : ''}`}
                  >
                    <span className="hm-nav__dot" aria-hidden="true" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link href="/dashboard" className="hm-nav__cta">
            <span>Get Started</span>
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="main">
        {/* 1. Centered Matte Black Hero flanked by shaded curved orange beams */}
        <section className="hm-hero" aria-labelledby="hero-heading">
          <HeroBeams />

          <div className="hm-container hm-hero__inner">
            <div className="hm-hero__badge">
              <span className="hm-hero__badge-left">Gemini Live</span>
              <span className="hm-hero__badge-right hm-fig">~1.0s Voice AI</span>
            </div>

            <h1 id="hero-heading" className="hm-hero__title">
              Answer Every Call
              <br />
              with Smarter
              <br />
              <span className="hm-hero__accent">Voice AI Reception.</span>
            </h1>

            <p className="hm-hero__lead">
              Real-time voice AI that speaks English and Bangla, switches to chat with shared memory, and books white-label meetings.
            </p>

            <div className="hm-hero__actions">
              <Link href="/a/velotexa" className="hm-hero-btn hm-hero-btn--primary">
                <span>Contact Us</span>
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
            </div>

            <div className="hm-hero__preview-wrap">
              <div className="hm-hero__preview-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/dashboard-preview.png"
                  width={1440}
                  height={900}
                  fetchPriority="high"
                  alt="Velotexa Voice customer dashboard preview showing voice minutes, visitor interests, and upcoming calls"
                  className="hm-hero__preview-img"
                />
                <div className="hm-hero__preview-fade" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Pinned Interactive Voice AI Workbench */}
        <VoiceWorkbench />

        {/* 3. Full-Width Pricing Table */}
        <section
          id="pricing"
          className="hm-pricing"
          aria-labelledby="pricing-heading"
        >
          <div className="hm-container">
            <div className="hm-head-split">
              <div>
                <h2 id="pricing-heading">
                  Voice minutes and chat quotas by plan.
                </h2>
              </div>

              <div className="hm-head-split__aside">
                <div
                  className="hm-billing-switch"
                  role="group"
                  aria-label="Billing period"
                >
                  {BILLING_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={billing === opt.id}
                      onClick={() => setBilling(opt.id)}
                      className="hm-billing-btn"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="hm-table-wrap">
              <table className="hm-price-table">
                <thead>
                  <tr>
                    <th scope="col">Plan</th>
                    <th scope="col">Monthly rate</th>
                    <th scope="col">Voice quota</th>
                    <th scope="col">Chat quota</th>
                    <th scope="col">Included</th>
                    <th scope="col">Start</th>
                  </tr>
                </thead>
                <tbody>
                  {SAAS_PLANS.map((plan) => {
                    const price =
                      billing === 'monthly'
                        ? plan.monthlyPrice
                        : billing === 'quarterly'
                          ? plan.quarterlyPrice
                          : plan.yearlyPrice;

                    return (
                      <tr key={plan.name}>
                        <td>
                          <div className="hm-plan-name">
                            <span>{plan.name}</span>
                            {plan.popular && (
                              <span className="hm-plan-popular">Most popular</span>
                            )}
                          </div>
                          <p className="hm-plan-desc">{plan.description}</p>
                        </td>
                        <td>
                          <span className="hm-plan-price hm-fig">${price}</span>{' '}
                          <span className="hm-plan-unit">/month</span>
                        </td>
                        <td className="hm-plan-quota hm-fig">
                          {plan.voiceMinutes}
                        </td>
                        <td className="hm-plan-quota hm-fig">
                          {plan.chatMessages}
                        </td>
                        <td>
                          <ul className="hm-plan-list">
                            {plan.features.map((feat) => (
                              <li key={feat}>{feat}</li>
                            ))}
                          </ul>
                        </td>
                        <td>
                          <Link
                            href="/register"
                            className={`hm-btn hm-btn--compact ${
                              plan.popular
                                ? 'hm-btn--primary'
                                : 'hm-btn--studio-outline'
                            }`}
                          >
                            Start Free Beta
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 4. Integrations & Real Protocol Console */}
        <section
          id="integrations"
          className="hm-integrations"
          aria-labelledby="integrations-heading"
        >
          <div className="hm-container">
            <div className="hm-head-split">
              <div>
                <h2 id="integrations-heading">
                  Three ways to put voice on your site.
                </h2>
              </div>
              <div className="hm-head-split__aside">
                <p className="lead">
                  Embed with one script tag, share a hosted link, or connect directly to REST and WebSocket endpoints.
                </p>
              </div>
            </div>

            <div className="hm-code-stage">
              <div
                className="hm-mode-list"
                role="tablist"
                aria-label="Integration modes"
              >
                {INTEGRATION_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={activeMode === mode.id}
                    onClick={() => {
                      setActiveMode(mode.id);
                      setCopied(false);
                    }}
                    className="hm-mode-item"
                  >
                    <span className="hm-mode-item__title">{mode.title}</span>
                    <span className="hm-mode-item__desc">{mode.desc}</span>
                  </button>
                ))}
              </div>

              <div className="hm-code-plate">
                <div className="hm-code-plate__head">
                  <span className="hm-code-plate__label hm-fig">
                    {selectedMode.filename}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="hm-btn hm-btn--studio-outline hm-btn--compact"
                  >
                    {copied ? 'Copied' : 'Copy snippet'}
                  </button>
                </div>

                <pre className="hm-code-pre">
                  <code>{selectedMode.code}</code>
                </pre>

                <div className="hm-code-plate__foot">
                  <span className="hm-code-plate__label">
                    {selectedMode.note}
                  </span>
                  <Link href="/a/velotexa" className="hm-text-link">
                    Open live hosted preview
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Committed Brand Orange Signature Closing Band */}
        <section className="hm-orange-band" aria-label="Get started">
          <div className="hm-container hm-orange-band__inner">
            <p className="hm-orange-band__statement">
              Put a live voice receptionist on your front desk today.
            </p>
            <div className="hm-orange-band__actions">
              <Link href="/register" className="hm-btn hm-btn--on-orange">
                Start Free Beta
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="hm-footer">
        <div className="hm-container">
          <div className="hm-footer__bottom">
            <p>© 2026 Velotexa Voice. Company AI Receptionist Platform.</p>
            <div className="hm-footer__links">
              <Link href="/login" className="hm-footer__link">
                Sign in
              </Link>
              <Link href="/dashboard" className="hm-footer__link">
                Customer Dashboard
              </Link>
              <Link href="/admin" className="hm-footer__link">
                Admin Console
              </Link>
              <Link href="/a/velotexa" className="hm-footer__link">
                Live Demo
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <Script id="hallmark-slots" strategy="afterInteractive">
        {HALLMARK_SLOTS_SCRIPT}
      </Script>
    </div>
  );
}
