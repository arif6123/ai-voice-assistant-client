'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import AuthShell from '@/components/saas/AuthShell';
import Button from '@/components/ui/Button';
import { FormField, Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/ToastProvider';
import { registerRequest } from '@/lib/saas-api';

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await registerRequest(companyName, email, password);
      toast.success('Workspace created! Welcome to Velotexa Voice.');
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to create account.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      activePath="/register"
      title="Launch your AI Receptionist"
      subtitle="Create your workspace and start taking voice & chat inquiries in minutes."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-[13px] text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
        <FormField label="Company Name" htmlFor="register-company">
          <Input
            id="register-company"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Acme Digital Agency"
          />
        </FormField>

        <FormField label="Work Email" htmlFor="register-email">
          <Input
            id="register-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="founder@acme.com"
          />
        </FormField>

        <FormField label="Password" htmlFor="register-password">
          <Input
            id="register-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
          />
        </FormField>

        <Button
          type="submit"
          size="md"
          pill
          fullWidth
          disabled={submitting}
          className="h-11"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating Workspace…</span>
            </>
          ) : (
            <>
              <span>Create Company Account</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-[13px] text-[var(--text-secondary)]">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-brand-accent hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
