'use client';

import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import { buttonVariants } from '@/components/ui/Button';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/cn';

interface BrandHeaderProps {
  activePath?: '/' | '/dashboard' | '/admin' | '/login' | '/register';
}

const NAV_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#integrations', label: 'Integrations' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/a/velotexa', label: 'Live Demo' },
] as const;

export default function BrandHeader({ activePath = '/' }: BrandHeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full px-4 pt-4 sm:px-6">
      <div className="glass-surface mx-auto max-w-6xl h-16 rounded-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <BrandMark size="lg" variant="gradient" glow />
          <span className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Velotexa Voice
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-[14px] font-medium">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3.5 py-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link
            href="/admin"
            className={cn(
              'hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-[13px] font-medium border transition-colors',
              activePath === '/admin'
                ? 'bg-[var(--pill-active-bg)] border-brand/50 text-[var(--text-primary)]'
                : 'bg-[var(--pill-bg)] border-[var(--glass-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-brand/35',
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-brand-accent" />
            <span>Admin</span>
          </Link>

          <Link
            href="/dashboard"
            className={buttonVariants({
              variant: activePath === '/dashboard' ? 'secondary' : 'primary',
              size: 'md',
              pill: true,
              className: activePath === '/dashboard' ? 'border-brand/50' : undefined,
            })}
          >
            Dashboard
          </Link>
        </div>
      </div>
    </header>
  );
}
