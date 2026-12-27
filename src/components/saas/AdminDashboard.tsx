'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Ban,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  CreditCard,
  Loader2,
  MessageSquare,
  Mic,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import DashboardShell, {
  type ShellNavItem,
} from '@/components/saas/DashboardShell';
import Badge from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/Card';
import { SearchInput } from '@/components/ui/Input';
import ProgressBar from '@/components/ui/ProgressBar';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/cn';
import { SAAS_PLANS } from '@/lib/mock-saas-data';
import {
  ApiError,
  fetchAdminTenants,
  logoutRequest,
  updateAdminTenantStatus,
} from '@/lib/saas-api';
import type { AdminTenantRow } from '@/types/saas';

type AdminTab = 'tenants' | 'security' | 'plans';
type TenantSortKey =
  | 'company'
  | 'plan'
  | 'voiceQuota'
  | 'chatQuota'
  | 'meetings'
  | 'status';
type SortDir = 'asc' | 'desc';

const ADMIN_TAB_TITLES: Record<AdminTab, string> = {
  tenants: 'Companies & Usage Quotas',
  security: 'Security & Abuse Guardrails',
  plans: 'Subscription Plans',
};

const SECURITY_GUARDRAILS = [
  {
    title: 'Idle & Max Call Billing Guard',
    status: 'Active',
    detail:
      '60s silence auto-disconnect + 10m hard call cap + 600ms client silence gating.',
  },
  {
    title: 'Admin & Tenant Auth Guard',
    status: 'Phase 1 Pending',
    detail:
      'JWT authentication + role guard locking /api/conversations and /api/meetings.',
  },
  {
    title: 'HTTP & WebSocket Rate Limits',
    status: 'Phase 1 Pending',
    detail:
      'Per-IP chat throttling and max 2 concurrent voice connections per IP.',
  },
  {
    title: 'Allowed Domain Origin Lock',
    status: 'Phase 3 Pending',
    detail:
      'Rejects stolen public widget keys embedded on unauthorized domains.',
  },
  {
    title: 'Production Swagger Lock',
    status: 'Phase 1 Pending',
    detail: 'Automatically disables /api/docs when NODE_ENV=production.',
  },
  {
    title: 'VPS Swap & Log Rotation',
    status: 'Active',
    detail:
      '4 GB Ubuntu swap file + 30 MB max Docker JSON log cap per container.',
  },
] as const;

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) {
    return (
      <ChevronsUpDown
        className="h-3.5 w-3.5 text-[var(--text-muted)]/70"
        aria-hidden="true"
      />
    );
  }
  return dir === 'asc' ? (
    <ChevronUp className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
  ) : (
    <ChevronDown className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>('tenants');
  const [tenants, setTenants] = useState<AdminTenantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: TenantSortKey; dir: SortDir }>({
    key: 'voiceQuota',
    dir: 'desc',
  });

  useEffect(() => {
    const controller = new AbortController();
    void fetchAdminTenants(controller.signal)
      .then((rows) => {
        if (controller.signal.aborted) return;
        setTenants(rows);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (err instanceof ApiError && err.isAuthError) {
          void logoutRequest().catch(() => {});
          toast.warning('Session expired. Please sign in again.');
          router.replace('/login?next=/admin');
          router.refresh();
          return;
        }
        toast.error(
          err instanceof Error ? err.message : 'Unable to load tenants.',
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [router, toast]);

  const toggleSort = (key: TenantSortKey) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' },
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? tenants.filter(
          (t) =>
            t.companyName.toLowerCase().includes(q) ||
            t.ownerEmail.toLowerCase().includes(q) ||
            t.slug.toLowerCase().includes(q) ||
            t.plan.toLowerCase().includes(q),
        )
      : [...tenants];

    const factor = sort.dir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      switch (sort.key) {
        case 'company':
          return a.companyName.localeCompare(b.companyName) * factor;
        case 'plan':
          return a.plan.localeCompare(b.plan) * factor;
        case 'voiceQuota':
          return (
            (a.voiceMinutesUsed / a.voiceMinutesLimit -
              b.voiceMinutesUsed / b.voiceMinutesLimit) *
            factor
          );
        case 'chatQuota':
          return (a.chatMessagesUsed - b.chatMessagesUsed) * factor;
        case 'meetings':
          return (a.meetingsBooked - b.meetingsBooked) * factor;
        case 'status':
          return a.status.localeCompare(b.status) * factor;
      }
    });
  }, [tenants, query, sort]);

  const metrics = useMemo(() => {
    let totalVoiceMins = 0;
    let totalChats = 0;
    let activeCount = 0;

    for (const t of tenants) {
      totalVoiceMins += t.voiceMinutesUsed;
      totalChats += t.chatMessagesUsed;
      if (t.status === 'Active') activeCount += 1;
    }

    const activePct =
      tenants.length > 0 ? Math.round((activeCount / tenants.length) * 100) : 0;

    return {
      totalVoiceMins,
      totalChats,
      activeCount,
      activePct,
      suspendedCount: tenants.length - activeCount,
      estSpend: (totalVoiceMins * 0.045 + totalChats * 0.0005).toFixed(2),
    };
  }, [tenants]);

  const toggleStatus = useCallback(
    async (id: string, currentStatus: 'Active' | 'Suspended') => {
      if (togglingId) return;
      const nextIsActive = currentStatus !== 'Active';
      setTogglingId(id);
      try {
        const res = await updateAdminTenantStatus(id, nextIsActive);
        setTenants((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: res.status } : t)),
        );
        toast.success(
          nextIsActive ? 'Tenant reactivated.' : 'Tenant suspended.',
        );
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : 'Unable to update tenant status.',
        );
      } finally {
        setTogglingId(null);
      }
    },
    [toast, togglingId],
  );

  const navItems: ShellNavItem[] = useMemo(
    () => [
      {
        id: 'tenants',
        label: 'Companies & Usage',
        icon: Building2,
        badge: String(tenants.length),
      },
      { id: 'security', label: 'Security & Limits', icon: ShieldCheck },
      { id: 'plans', label: 'Plans & Quotas', icon: CreditCard },
    ],
    [tenants.length],
  );

  return (
    <DashboardShell
      role="admin"
      workspaceTitle="Velotexa Admin"
      workspaceMeta="Platform Console"
      pageTitle={ADMIN_TAB_TITLES[activeTab]}
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={(id) => setActiveTab(id as AdminTab)}
      sidebarFooter={
        <div className="space-y-1.5 text-[12px]">
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">Active Tenants</span>
            <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {metrics.activeCount}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">Suspended</span>
            <span className="font-semibold tabular-nums text-red-700 dark:text-red-400">
              {metrics.suspendedCount}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">Est. AI Cost</span>
            <span className="font-semibold tabular-nums text-[var(--text-primary)]">
              ${metrics.estSpend}
            </span>
          </div>
        </div>
      }
    >
      {activeTab === 'tenants' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              icon={Building2}
              label="Companies Onboarded"
              value={`${metrics.activeCount} / ${tenants.length}`}
              pill={`${metrics.activePct}% active`}
              pillTone="success"
              sub="Active vs. total tenants"
            />
            <StatCard
              icon={Mic}
              label="Monthly Voice Minutes"
              value={`${metrics.totalVoiceMins} min`}
              pill={`${tenants.length} tenants`}
              sub="Across all company assistants"
            />
            <StatCard
              icon={MessageSquare}
              label="Monthly Chat Messages"
              value={metrics.totalChats.toLocaleString()}
              sub="Text chat + visitor insights"
            />
            <StatCard
              icon={Activity}
              label="Est. Upstream AI Spend"
              value={`$${metrics.estSpend}`}
              pill="MTD"
              pillTone="brand"
              sub="Month-to-date estimate"
            />
          </div>

          <section className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
            <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <SearchInput
                inputSize="sm"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search company or email..."
                containerClassName="w-full sm:w-72"
              />
              <span className="text-[12.5px] text-[var(--text-muted)] tabular-nums">
                Showing {filtered.length} of {tenants.length} companies
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="bg-[var(--dash-table-head)] border-y border-[var(--glass-border)] text-[12px] font-medium text-[var(--text-muted)]">
                    <th className="py-3 pl-5 pr-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('company')}
                        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>Company</span>
                        <SortIcon active={sort.key === 'company'} dir={sort.dir} />
                      </button>
                    </th>
                    <th className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('plan')}
                        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>Plan</span>
                        <SortIcon active={sort.key === 'plan'} dir={sort.dir} />
                      </button>
                    </th>
                    <th className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('voiceQuota')}
                        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>Voice Quota</span>
                        <SortIcon active={sort.key === 'voiceQuota'} dir={sort.dir} />
                      </button>
                    </th>
                    <th className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('chatQuota')}
                        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>Chat Quota</span>
                        <SortIcon active={sort.key === 'chatQuota'} dir={sort.dir} />
                      </button>
                    </th>
                    <th className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('meetings')}
                        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>Meetings</span>
                        <SortIcon active={sort.key === 'meetings'} dir={sort.dir} />
                      </button>
                    </th>
                    <th className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('status')}
                        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>Status</span>
                        <SortIcon active={sort.key === 'status'} dir={sort.dir} />
                      </button>
                    </th>
                    <th className="py-3 pl-3 pr-5 whitespace-nowrap text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--dash-divider)] text-[13.5px]">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-10 px-5 text-center text-[13px] text-[var(--text-muted)]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-brand" />
                          <span>Loading companies…</span>
                        </span>
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-10 px-5 text-center text-[13px] text-[var(--text-muted)]"
                      >
                        No companies match &ldquo;{query}&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((t) => {
                      const voicePct = Math.min(
                        100,
                        Math.round(
                          (t.voiceMinutesUsed / t.voiceMinutesLimit) * 100,
                        ),
                      );
                      const isActive = t.status === 'Active';
                      return (
                        <tr
                          key={t.id}
                          className="hover:bg-[var(--glass-bg-hover)] transition-colors"
                        >
                          <td className="py-4 pl-5 pr-3">
                            <p className="font-medium text-[var(--text-primary)]">
                              {t.companyName}
                            </p>
                            <p className="text-[12px] text-[var(--text-muted)]">
                              {t.ownerEmail} · Voice: {t.voiceName}
                            </p>
                          </td>
                          <td className="py-4 px-3 whitespace-nowrap">
                            <p className="font-medium text-[var(--text-primary)]">
                              {t.plan}
                            </p>
                            <p className="text-[12px] text-[var(--text-muted)]">
                              {t.billingCycle}
                            </p>
                          </td>
                          <td className="py-4 px-3 min-w-[168px]">
                            <div className="flex justify-between text-[12px] mb-1.5 tabular-nums">
                              <span className="text-[var(--text-primary)]">
                                {t.voiceMinutesUsed} / {t.voiceMinutesLimit}m
                              </span>
                              <span className="text-[var(--text-muted)]">
                                {voicePct}%
                              </span>
                            </div>
                            <ProgressBar
                              value={voicePct}
                              tone={voicePct >= 90 ? 'danger' : 'brand'}
                            />
                          </td>
                          <td className="py-4 px-3 text-[13px] text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                            {t.chatMessagesUsed.toLocaleString()} /{' '}
                            {t.chatMessagesLimit.toLocaleString()}
                          </td>
                          <td className="py-4 px-3 text-[13.5px] font-medium tabular-nums text-[var(--text-primary)]">
                            {t.meetingsBooked}
                          </td>
                          <td className="py-4 px-3 whitespace-nowrap">
                            <Badge
                              variant="soft"
                              tone={isActive ? 'success' : 'danger'}
                            >
                              {isActive ? (
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{t.status}</span>
                            </Badge>
                          </td>
                          <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              disabled={togglingId === t.id}
                              onClick={() => void toggleStatus(t.id, t.status)}
                              className={cn(
                                'h-8 px-3 rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5 border transition-colors cursor-pointer bg-[var(--surface-elevated)] disabled:opacity-50',
                                isActive
                                  ? 'border-[var(--glass-border)] text-[var(--text-secondary)] hover:border-red-300 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-500/40 dark:hover:bg-red-500/10 dark:hover:text-red-400'
                                  : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/35 dark:text-emerald-400 dark:hover:bg-emerald-500/10',
                              )}
                            >
                              {togglingId === t.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>{isActive ? 'Suspend' : 'Reactivate'}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'security' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {SECURITY_GUARDRAILS.map((item) => (
            <section
              key={item.title}
              className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)] leading-snug">
                  {item.title}
                </h2>
                <Badge
                  variant="soft"
                  tone={item.status === 'Active' ? 'success' : 'warning'}
                >
                  {item.status}
                </Badge>
              </div>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {item.detail}
              </p>
            </section>
          ))}
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {SAAS_PLANS.map((plan) => (
            <section
              key={plan.name}
              className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">
                  {plan.name}
                </h2>
                <Badge variant="soft" tone="brand" className="tabular-nums">
                  ${plan.monthlyPrice} / ${plan.quarterlyPrice} / ${plan.yearlyPrice}
                </Badge>
              </div>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {plan.description}
              </p>
              <div className="rounded-xl bg-[var(--dash-table-head)] border border-[var(--glass-border)] p-3.5 text-[13px] space-y-1">
                <p className="font-medium text-[var(--text-primary)] tabular-nums">
                  {plan.voiceMinutes}
                </p>
                <p className="text-[var(--text-secondary)] tabular-nums">
                  {plan.chatMessages}
                </p>
              </div>
            </section>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
