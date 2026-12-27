import type { HTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'glass' | 'subtle';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  rounded?: 'xl' | '2xl' | '3xl';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
} as const;

const ROUNDED_MAP = {
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-[28px]',
} as const;

export function Card({
  variant = 'glass',
  padding = 'lg',
  rounded = '2xl',
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        variant === 'glass'
          ? 'glass-surface'
          : 'bg-[var(--pill-bg)] border border-[var(--glass-border)]',
        PADDING_MAP[padding],
        ROUNDED_MAP[rounded],
        className,
      )}
      {...props}
    />
  );
}

export interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  icon?: LucideIcon;
  pill?: string;
  pillTone?: 'neutral' | 'brand' | 'success';
  className?: string;
}

const STAT_PILL_CLASSES = {
  neutral:
    'bg-[#F4F4F5] text-[#52525B] dark:bg-[#232329] dark:text-[#A1A1AA]',
  brand:
    'bg-[#FFF3EB] text-[#C2410C] dark:bg-orange-500/15 dark:text-orange-300',
  success:
    'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-500/15 dark:text-emerald-400',
} as const;

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  pill,
  pillTone = 'neutral',
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-[14px] p-5 bg-[var(--surface-elevated)] border border-[var(--glass-border)] shadow-[var(--dash-card-shadow)] transition-colors duration-150 hover:border-[var(--glass-border-hover)]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium text-[var(--text-secondary)] leading-5">
          {label}
        </span>
        {Icon && (
          <span className="h-8 w-8 rounded-lg bg-[var(--pill-bg)] border border-[var(--glass-border)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2.5 flex-wrap">
        <p className="text-[26px] font-semibold tracking-[-0.02em] tabular-nums text-[var(--text-primary)] leading-none">
          {value}
        </p>
        {pill && (
          <span
            className={cn(
              'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap',
              STAT_PILL_CLASSES[pillTone],
            )}
          >
            {pill}
          </span>
        )}
      </div>

      <p className="mt-2 text-[12px] text-[var(--text-muted)]">{sub}</p>
    </div>
  );
}

export interface SectionHeaderProps {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}

export function SectionHeader({
  title,
  icon: Icon,
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      <div className="flex items-center gap-2 min-w-0">
        {Icon && <Icon className="h-4 w-4 text-brand-accent shrink-0" />}
        <h2 className="text-[16px] sm:text-[17px] font-semibold tracking-[-0.01em] truncate">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
