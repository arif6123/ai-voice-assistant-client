import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant =
  | 'primary'
  | 'gradient'
  | 'secondary'
  | 'glass'
  | 'ghost'
  | 'danger';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand hover:bg-brand-hover text-white shadow-[var(--brand-shadow)] hover:shadow-[var(--brand-shadow-hover)]',
  gradient:
    'bg-brand-gradient hover:opacity-92 text-white shadow-[var(--brand-shadow)]',
  secondary:
    'bg-[var(--pill-bg)] hover:bg-[var(--pill-active-bg)] text-[var(--text-primary)] border border-[var(--glass-border)] hover:border-brand/45',
  glass:
    'glass-surface text-[var(--text-primary)] hover:bg-[var(--glass-bg-hover)] hover:border-[var(--glass-border-hover)]',
  ghost:
    'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)]',
  danger:
    'border border-red-500/35 text-red-600 dark:text-red-400 hover:bg-red-500/10',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-8 px-3 text-[12px] gap-1.5',
  sm: 'h-9 px-3.5 text-[13px] gap-1.5',
  md: 'h-10 px-4 text-[14px] gap-2',
  lg: 'h-12 px-7 text-[15px] gap-2',
  icon: 'h-9 w-9 p-0',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  pill = false,
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    'inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-bg)] disabled:opacity-45 disabled:pointer-events-none cursor-pointer shrink-0',
    pill ? 'rounded-full' : 'rounded-xl',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && 'w-full',
    className,
  );
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStyleOptions {}

export default function Button({
  variant = 'primary',
  size = 'md',
  pill = false,
  fullWidth = false,
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, size, pill, fullWidth, className })}
      {...props}
    />
  );
}
