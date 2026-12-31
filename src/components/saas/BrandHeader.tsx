'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BrandHeaderProps {
  activePath?: '/' | '/login' | '/register';
}

type SectionId = 'features' | 'pricing' | 'integrations';

const SECTION_IDS: readonly SectionId[] = [
  'features',
  'pricing',
  'integrations',
];

interface NavLinkItem {
  href: string;
  label: string;
  sectionId?: SectionId;
}

const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '/#features', label: 'Capabilities', sectionId: 'features' },
  { href: '/#pricing', label: 'Pricing', sectionId: 'pricing' },
  { href: '/#integrations', label: 'Integrations', sectionId: 'integrations' },
  { href: '/a/velotexa', label: 'Live Demo' },
  { href: '/admin', label: 'Admin' },
];

function isSectionId(value: string): value is SectionId {
  return (SECTION_IDS as readonly string[]).includes(value);
}

export default function BrandHeader({ activePath = '/' }: BrandHeaderProps) {
  const [activeSection, setActiveSection] = useState<SectionId>('features');

  useEffect(() => {
    if (activePath !== '/') return;

    let rafId: number | null = null;

    const computeActiveSection = (): SectionId => {
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) return 'integrations';

      let current: SectionId = 'features';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 160) {
          current = id;
        }
      }
      return current;
    };

    const syncFromScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setActiveSection(computeActiveSection());
      });
    };

    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (isSectionId(hash)) {
        setActiveSection(hash);
      } else {
        syncFromScroll();
      }
    };

    // Defer initial sync via rAF to avoid synchronous setState in effect
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      const hash = window.location.hash.replace(/^#/, '');
      if (isSectionId(hash) && window.scrollY < 40) {
        setActiveSection(hash);
      } else {
        setActiveSection(computeActiveSection());
      }
    });

    window.addEventListener('scroll', syncFromScroll, { passive: true });
    window.addEventListener('resize', syncFromScroll, { passive: true });
    window.addEventListener('hashchange', syncFromHash);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', syncFromScroll);
      window.removeEventListener('resize', syncFromScroll);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, [activePath]);

  const handleSectionClick = (
    e: MouseEvent<HTMLAnchorElement>,
    sectionId: SectionId,
  ) => {
    if (activePath !== '/') return;
    const target = document.getElementById(sectionId);
    if (!target) return;

    e.preventDefault();
    setActiveSection(sectionId);

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    target.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
    window.history.replaceState(null, '', `/#${sectionId}`);
  };

  const cta =
    activePath === '/login'
      ? { href: '/register', label: 'Create Account' }
      : activePath === '/register'
        ? { href: '/login', label: 'Sign In' }
        : { href: '/dashboard', label: 'Get Started' };

  return (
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
            {NAV_LINKS.map((link) => {
              const isActive =
                activePath === '/' &&
                link.sectionId !== undefined &&
                activeSection === link.sectionId;

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={
                      link.sectionId
                        ? (e) => handleSectionClick(e, link.sectionId!)
                        : undefined
                    }
                    className={`hm-nav__link${isActive ? ' hm-nav__link--active' : ''}`}
                  >
                    <span className="hm-nav__dot" aria-hidden="true" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <Link href={cta.href} className="hm-nav__cta">
          <span>{cta.label}</span>
          <ChevronRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
