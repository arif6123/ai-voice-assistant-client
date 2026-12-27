import { cn } from '@/lib/cn';

export interface ProgressBarProps {
  /** Percentage from 0 to 100 */
  value: number;
  tone?: 'brand' | 'danger';
  size?: 'sm' | 'md';
  className?: string;
}

export default function ProgressBar({
  value,
  tone = 'brand',
  size = 'sm',
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div
      className={cn(
        'w-full rounded-full bg-[var(--pill-active-bg)] overflow-hidden',
        size === 'sm' ? 'h-1.5' : 'h-2',
        className,
      )}
    >
      <div
        style={{ width: `${clamped}%` }}
        className={cn(
          'h-full rounded-full transition-[width] duration-300',
          tone === 'danger' ? 'bg-red-500' : 'bg-brand-gradient',
        )}
      />
    </div>
  );
}
