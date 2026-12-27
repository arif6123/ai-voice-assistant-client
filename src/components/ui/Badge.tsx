import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'brand' | 'success' | 'warning' | 'danger' | 'neutral';
export type BadgeVariant = 'pill' | 'soft';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  size?: 'xs' | 'sm';
}

const PILL_TONE_CLASSES: Record<BadgeTone, string> = {
  brand: 'bg-brand-soft text-brand-accent border border-brand-border',
  success:
    'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30',
  warning:
    'bg-amber-500/12 text-amber-700 dark:text-amber-400 border border-amber-500/30',
  danger:
    'bg-red-500/12 text-red-700 dark:text-red-400 border border-red-500/30',
  neutral:
    'bg-[var(--pill-active-bg)] text-[var(--text-secondary)] border border-transparent',
};

const SOFT_TONE_CLASSES: Record<BadgeTone, string> = {
  brand:
    'bg-[#FFF3EB] text-[#C2410C] dark:bg-orange-500/15 dark:text-orange-300 border-0',
  neutral:
    'bg-[#F4F4F5] text-[#52525B] dark:bg-zinc-800 dark:text-zinc-300 border-0',
  success:
    'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-500/15 dark:text-emerald-400 border-0',
  warning:
    'bg-[#FFFBEB] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-400 border-0',
  danger:
    'bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-500/15 dark:text-red-400 border-0',
};

export default function Badge({
  tone = 'neutral',
  variant = 'pill',
  size = 'xs',
  className,
  ...props
}: BadgeProps) {
  const isSoft = variant === 'soft';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium shrink-0 whitespace-nowrap',
        isSoft
          ? 'rounded-md px-2.5 py-1 text-[12px] leading-none'
          : cn(
              'rounded-full',
              size === 'xs' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-0.5 text-[12px]',
            ),
        isSoft ? SOFT_TONE_CLASSES[tone] : PILL_TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
