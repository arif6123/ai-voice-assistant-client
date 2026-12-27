import { cn } from '@/lib/cn';

export interface CodeBlockProps {
  children: string;
  accent?: boolean;
  wrap?: boolean;
  className?: string;
}

export default function CodeBlock({
  children,
  accent = false,
  wrap = false,
  className,
}: CodeBlockProps) {
  return (
    <pre
      style={{
        background: 'var(--code-bg)',
        color: accent ? 'var(--code-accent)' : 'var(--code-text)',
      }}
      className={cn(
        'rounded-xl border border-white/10 p-3.5 text-[12px] font-mono leading-relaxed',
        wrap ? 'whitespace-pre-wrap break-all' : 'overflow-x-auto',
        className,
      )}
    >
      {children}
    </pre>
  );
}
