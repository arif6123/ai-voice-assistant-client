'use client';

import { memo } from 'react';
import { cn } from '@/lib/cn';

export interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'rounded';
  variant?: 'brand' | 'gradient' | 'admin';
  glow?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { outer: 'h-6 w-6', inner: 'h-2 w-2' },
  md: { outer: 'h-7 w-7', inner: 'h-2.5 w-2.5' },
  lg: { outer: 'h-8 w-8', inner: 'h-2.5 w-2.5' },
} as const;

const VARIANT_MAP = {
  brand: 'bg-brand',
  gradient: 'bg-brand-gradient',
  admin: 'bg-brand-admin',
} as const;

function BrandMarkComponent({
  size = 'lg',
  shape = 'circle',
  variant = 'gradient',
  glow = false,
  className,
}: BrandMarkProps) {
  const dims = SIZE_MAP[size];

  return (
    <span
      aria-hidden="true"
      className={cn(
        'shrink-0 flex items-center justify-center',
        dims.outer,
        shape === 'circle' ? 'rounded-full' : 'rounded-xl',
        VARIANT_MAP[variant],
        glow && 'shadow-[0_0_16px_rgba(249,115,22,0.45)]',
        className,
      )}
    >
      <span className={cn('rounded-full bg-[var(--surface-bg)]', dims.inner)} />
    </span>
  );
}

const BrandMark = memo(BrandMarkComponent);
export default BrandMark;
