import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/cn';

const BASE_FIELD_CLASS =
  'w-full rounded-xl bg-[var(--pill-bg)] border border-[var(--glass-border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-200 focus:outline-none focus:border-brand/70 focus:ring-2 focus:ring-brand/15';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  inputSize?: 'sm' | 'md' | 'lg';
  surface?: 'pill' | 'page';
}

export function Input({
  inputSize = 'lg',
  surface = 'pill',
  className,
  ...props
}: InputProps) {
  return (
    <input
      className={cn(
        BASE_FIELD_CLASS,
        surface === 'page' && 'bg-[var(--surface-bg)] rounded-lg',
        inputSize === 'sm' && 'h-9 px-3 text-[13px]',
        inputSize === 'md' && 'h-10 px-3.5 text-[14px]',
        inputSize === 'lg' && 'h-11 px-3.5 text-[14px]',
        className,
      )}
      {...props}
    />
  );
}

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  surface?: 'pill' | 'page';
}

export function Textarea({
  surface = 'pill',
  className,
  ...props
}: TextareaProps) {
  return (
    <textarea
      className={cn(
        BASE_FIELD_CLASS,
        'p-3.5 text-[14px] leading-relaxed',
        surface === 'page' && 'bg-[var(--surface-bg)] rounded-lg p-2.5 text-[13px]',
        className,
      )}
      {...props}
    />
  );
}

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  hint,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-[13px] font-medium text-[var(--text-secondary)]"
        >
          {label}
        </label>
        {hint && (
          <span className="text-[12px] text-[var(--text-muted)]">{hint}</span>
        )}
      </div>
      {children}
    </div>
  );
}

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  inputSize?: 'sm' | 'md';
  containerClassName?: string;
}

export function SearchInput({
  inputSize = 'md',
  containerClassName,
  className,
  ...props
}: SearchInputProps) {
  return (
    <div className={cn('relative', containerClassName)}>
      <Search
        aria-hidden="true"
        className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
      />
      <Input
        type="text"
        data-search-input="true"
        inputSize={inputSize}
        className={cn(
          'pl-9 pr-3 text-[13px] bg-[var(--pill-bg)] border-[var(--glass-border)]',
          className,
        )}
        {...props}
      />
    </div>
  );
}
