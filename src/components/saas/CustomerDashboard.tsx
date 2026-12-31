'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Bot,
  Code2,
  ExternalLink,
  MessageSquare,
  Mic,
  SlidersHorizontal,
} from 'lucide-react';
import DashboardShell, {
  type ShellNavItem,
} from '@/components/saas/DashboardShell';
import OverviewTab from '@/components/saas/customer/OverviewTab';
import { buttonVariants } from '@/components/ui/Button';
import ProgressBar from '@/components/ui/ProgressBar';
import { useToast } from '@/components/ui/ToastProvider';
import {
  ApiError,
  fetchAssistantStats,
  fetchDashboardConversations,
  fetchDashboardMeetings,
  fetchMyAssistant,
  logoutRequest,
  updateMyAssistant,
  type AssistantStats,
} from '@/lib/saas-api';
import type {
  CompanyAssistantConfig,
  DashboardConversation,
  DashboardMeeting,
} from '@/types/saas';

const TabFallback = () => (
  <div className="space-y-4">
    <div className="h-10 w-64 rounded-xl bg-[var(--pill-bg)] animate-pulse" />
    <div className="h-48 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
  </div>
);

const AssistantSetupTab = dynamic(
  () => import('@/components/saas/customer/AssistantSetupTab'),
  { loading: TabFallback },
);
const WidgetSettingsTab = dynamic(
  () => import('@/components/saas/customer/WidgetSettingsTab'),
  { loading: TabFallback },
);
const InboxTab = dynamic(() => import('@/components/saas/customer/InboxTab'), {
  loading: TabFallback,
});
const EmbedApiTab = dynamic(
  () => import('@/components/saas/customer/EmbedApiTab'),
  { loading: TabFallback },
);

type DashboardTab = 'overview' | 'assistant' | 'widget' | 'inbox' | 'embed';

const TAB_TITLES: Record<DashboardTab, string> = {
  overview: 'Overview',
  assistant: 'Assistant Setup',
  widget: 'Widget Settings',
  inbox: 'Conversations & Meetings',
  embed: 'Embed & API',
};

const EMPTY_STATS: AssistantStats = {
  totalConversations: 0,
  voiceConversations: 0,
  chatConversations: 0,
  hybridConversations: 0,
  totalMessages: 0,
  totalMeetings: 0,
  topInterests: [],
};

export default function CustomerDashboard() {
  const router = useRouter();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [loading, setLoading] = useState(true);
  const [savedConfig, setSavedConfig] = useState<CompanyAssistantConfig | null>(
    null,
  );
  const [config, setConfig] = useState<CompanyAssistantConfig | null>(null);
  const [stats, setStats] = useState<AssistantStats>(EMPTY_STATS);
  const [conversations, setConversations] = useState<DashboardConversation[]>(
    [],
  );
  const [meetings, setMeetings] = useState<DashboardMeeting[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleAuthExpiry = useCallback(async () => {
    await logoutRequest().catch(() => {});
    toast.warning('Your session expired. Please sign in again.');
    router.replace('/login?next=/dashboard');
    router.refresh();
  }, [router, toast]);

  useEffect(() => {
    const controller = new AbortController();

    void Promise.all([
      fetchMyAssistant(controller.signal),
      fetchAssistantStats(controller.signal).catch(() => EMPTY_STATS),
      fetchDashboardConversations(30, controller.signal).catch(() => []),
      fetchDashboardMeetings(30, controller.signal).catch(() => []),
    ])
      .then(([remoteAssistant, remoteStats, remoteConversations, remoteMeetings]) => {
        if (controller.signal.aborted) return;
        setSavedConfig(remoteAssistant);
        setConfig(remoteAssistant);
        setStats(remoteStats);
        setConversations(remoteConversations);
        setMeetings(remoteMeetings);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (err instanceof ApiError && err.isAuthError) {
          void handleAuthExpiry();
          return;
        }
        toast.error(
          err instanceof Error
            ? err.message
            : 'Unable to load dashboard data from server.',
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [handleAuthExpiry, toast]);

  const isDirty = useMemo(
    () =>
      Boolean(
        config &&
          savedConfig &&
          JSON.stringify(config) !== JSON.stringify(savedConfig),
      ),
    [config, savedConfig],
  );

  const navItems = useMemo<ShellNavItem[]>(
    () => [
      { id: 'overview', label: 'Overview', icon: BarChart3 },
      { id: 'assistant', label: 'Assistant Setup', icon: Bot },
      { id: 'widget', label: 'Widget Settings', icon: SlidersHorizontal },
      {
        id: 'inbox',
        label: 'Conversations & Meetings',
        icon: MessageSquare,
        badge: String(conversations.length),
      },
      { id: 'embed', label: 'Embed & API', icon: Code2 },
    ],
    [conversations.length],
  );

  const handleSave = useCallback(async () => {
    if (saving || !config) return;
    setSaveError(null);
    setSaving(true);
    try {
      const updated = await updateMyAssistant(config);
      setSavedConfig(updated);
      setConfig(updated);
      setSavedNotice(true);
      toast.success('Assistant settings saved.');
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      if (err instanceof ApiError && err.isAuthError) {
        void handleAuthExpiry();
        return;
      }
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to save assistant settings.';
      setSaveError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }, [config, handleAuthExpiry, saving, toast]);

  const handleDiscard = useCallback(() => {
    setSaveError(null);
    if (savedConfig) setConfig(savedConfig);
  }, [savedConfig]);

  const setConfigAdapter: React.Dispatch<
    React.SetStateAction<CompanyAssistantConfig>
  > = useCallback((updater) => {
    setConfig((prev) => {
      if (!prev) return prev;
      return typeof updater === 'function' ? updater(prev) : updater;
    });
  }, []);

  const openInbox = useCallback(() => setActiveTab('inbox'), []);

  const msgPct = Math.min(100, Math.round((stats.totalMessages / 5000) * 100));
  const convPct = Math.min(
    100,
    Math.round((stats.totalConversations / 350) * 100),
  );

  return (
    <DashboardShell
      role="customer"
      workspaceTitle={config?.brandName ?? 'Loading…'}
      workspaceMeta={
        config
          ? config.isActive
            ? 'Free Beta · Active'
            : 'Free Beta · Paused'
          : 'Loading workspace…'
      }
      pageTitle={TAB_TITLES[activeTab]}
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={(id) => setActiveTab(id as DashboardTab)}
      topBarActions={
        config ? (
          <Link
            href={`/a/${config.slug}`}
            className={buttonVariants({
              variant: 'primary',
              size: 'sm',
              className: 'rounded-lg text-[13px]',
            })}
          >
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Test Live Receptionist</span>
            <ExternalLink className="h-3 w-3 opacity-85" aria-hidden="true" />
          </Link>
        ) : null
      }
      sidebarFooter={
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-medium text-[var(--text-primary)]">
              Monthly Quota
            </span>
            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              {config?.isActive === false ? 'Paused' : 'Free Beta'}
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
              <span>Sessions</span>
              <span>{stats.totalConversations} / 350</span>
            </div>
            <ProgressBar value={convPct} />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
              <span>Messages</span>
              <span>{stats.totalMessages.toLocaleString()} / 5,000</span>
            </div>
            <ProgressBar value={msgPct} />
          </div>
        </div>
      }
    >
      {loading || !config ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="h-28 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
            <div className="h-28 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
            <div className="h-28 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
            <div className="h-28 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
          </div>
          <div className="h-64 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <OverviewTab
              voiceName={config.voiceName}
              bookingEnabled={config.bookingEnabled}
              stats={stats}
              meetings={meetings}
              onOpenInbox={openInbox}
            />
          )}

          {activeTab === 'assistant' && (
            <AssistantSetupTab
              config={config}
              setConfig={setConfigAdapter}
              isDirty={isDirty}
              saving={saving}
              saveError={saveError}
              savedNotice={savedNotice}
              onSave={handleSave}
              onDiscard={handleDiscard}
            />
          )}

          {activeTab === 'widget' && (
            <WidgetSettingsTab
              brandName={config.brandName}
              bookingEnabled={config.bookingEnabled}
            />
          )}

          {activeTab === 'inbox' && (
            <InboxTab conversations={conversations} meetings={meetings} />
          )}

          {activeTab === 'embed' && (
            <EmbedApiTab slug={config.slug} publicKey={config.publicKey} />
          )}
        </>
      )}
    </DashboardShell>
  );
}
