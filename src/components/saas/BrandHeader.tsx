'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BrandHeaderProps {
  activePath?: '/' | '/login' | '/register';
}

const NAV_LINKS = [
  { href: '/#features', label: 'Capabilities', id: 'capabilities' },
  { href: '/#pricing', label: 'Pricing', id: 'pricing' },
  { href: '/#integrations', label: 'Integrations', id: 'integrations' },
  { href: '/a/velotexa', label: 'Live Demo', id: 'demo' },
  { href: '/admin', label: 'Admin', id: 'admin' },
] as const;

export default function BrandHeader({ activePath = '/' }: BrandHeaderProps) {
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
              const isActive = activePath === '/' && link.id === 'capabilities';
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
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
