'use client';

import { memo, useState, type Dispatch, type SetStateAction } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Headphones,
  Loader2,
  Lock,
  Mail,
  Paperclip,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Send,
  Shield,
  Trash2,
  Video,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { FormField, Input, Textarea } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/cn';
import { GEMINI_VOICE_OPTIONS } from '@/lib/mock-saas-data';
import { sendTestEmailRequest } from '@/lib/saas-api';
import type {
  CompanyAssistantConfig,
  CompanyFaqItem,
  CompanyServiceItem,
  WeekdayCode,
} from '@/types/saas';

type SetupSectionTab = 'profile' | 'knowledge' | 'booking' | 'security';

const WEEKDAYS: readonly WeekdayCode[] = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];

const DURATION_OPTIONS: readonly (15 | 30 | 45 | 60)[] = [15, 30, 45, 60];

interface AssistantSetupTabProps {
  config: CompanyAssistantConfig;
  setConfig: Dispatch<SetStateAction<CompanyAssistantConfig>>;
  isDirty: boolean;
  saving?: boolean;
  saveError?: string | null;
  savedNotice: boolean;
  onSave: () => void | Promise<void>;
  onDiscard: () => void;
}

function AssistantSetupTabComponent({
  config,
  setConfig,
  isDirty,
  saving = false,
  saveError = null,
  savedNotice,
  onSave,
  onDiscard,
}: AssistantSetupTabProps) {
  const toast = useToast();
  const [section, setSection] = useState<SetupSectionTab>('profile');
  const [copiedLink, setCopiedLink] = useState(false);

  // Service modal state
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceDraft, setServiceDraft] = useState({
    name: '',
    timeline: '',
    description: '',
  });

  // FAQ modal state
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqDraft, setFaqDraft] = useState({ question: '', answer: '' });

  // Rule modal state
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [editingRuleIdx, setEditingRuleIdx] = useState<number | null>(null);
  const [ruleDraft, setRuleDraft] = useState('');

  // Extra notes modal state
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');

  // Domain modal state
  const [domainModalOpen, setDomainModalOpen] = useState(false);
  const [domainDraft, setDomainDraft] = useState('');

  // Test email state
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailTestResult, setEmailTestResult] = useState<string | null>(null);

  // --- Service Modal Handlers ---
  const openAddService = () => {
    setEditingServiceId(null);
    setServiceDraft({ name: '', timeline: '', description: '' });
    setServiceModalOpen(true);
  };

  const openEditService = (srv: CompanyServiceItem) => {
    setEditingServiceId(srv.id);
    setServiceDraft({
      name: srv.name,
      timeline: srv.timeline,
      description: srv.description,
    });
    setServiceModalOpen(true);
  };

  const saveServiceModal = () => {
    const name = serviceDraft.name.trim();
    if (!name) return;
    if (editingServiceId) {
      setConfig((p) => ({
        ...p,
        services: p.services.map((s) =>
          s.id === editingServiceId
            ? {
                ...s,
                name,
                timeline: serviceDraft.timeline.trim(),
                description: serviceDraft.description.trim(),
              }
            : s,
        ),
      }));
    } else {
      setConfig((p) => ({
        ...p,
        services: [
          ...p.services,
          {
            id: `srv_${Date.now()}`,
            name,
            timeline: serviceDraft.timeline.trim(),
            description: serviceDraft.description.trim(),
          },
        ],
      }));
    }
    setServiceModalOpen(false);
  };

  const deleteService = (id: string) => {
    setConfig((p) => ({
      ...p,
      services: p.services.filter((s) => s.id !== id),
    }));
  };

  // --- FAQ Modal Handlers ---
  const openAddFaq = () => {
    setEditingFaqId(null);
    setFaqDraft({ question: '', answer: '' });
    setFaqModalOpen(true);
  };

  const openEditFaq = (faq: CompanyFaqItem) => {
    setEditingFaqId(faq.id);
    setFaqDraft({ question: faq.question, answer: faq.answer });
    setFaqModalOpen(true);
  };

  const saveFaqModal = () => {
    const question = faqDraft.question.trim();
    const answer = faqDraft.answer.trim();
    if (!question || !answer) return;
    if (editingFaqId) {
      setConfig((p) => ({
        ...p,
        faqs: p.faqs.map((f) =>
          f.id === editingFaqId ? { ...f, question, answer } : f,
        ),
      }));
    } else {
      setConfig((p) => ({
        ...p,
        faqs: [...p.faqs, { id: `faq_${Date.now()}`, question, answer }],
      }));
    }
    setFaqModalOpen(false);
  };

  const deleteFaq = (id: string) => {
    setConfig((p) => ({
      ...p,
      faqs: p.faqs.filter((f) => f.id !== id),
    }));
  };

  // --- Rule Modal Handlers ---
  const openAddRule = () => {
    setEditingRuleIdx(null);
    setRuleDraft('');
    setRuleModalOpen(true);
  };

  const openEditRule = (idx: number, value: string) => {
    setEditingRuleIdx(idx);
    setRuleDraft(value);
    setRuleModalOpen(true);
  };

  const saveRuleModal = () => {
    const cleaned = ruleDraft.trim();
    if (!cleaned) return;
    if (editingRuleIdx !== null) {
      setConfig((p) => ({
        ...p,
        aiRules: p.aiRules.map((r, i) => (i === editingRuleIdx ? cleaned : r)),
      }));
    } else {
      setConfig((p) => ({ ...p, aiRules: [...p.aiRules, cleaned] }));
    }
    setRuleModalOpen(false);
  };

  const deleteRule = (idx: number) => {
    setConfig((p) => ({
      ...p,
      aiRules: p.aiRules.filter((_, i) => i !== idx),
    }));
  };

  // --- Extra Notes Modal ---
  const openNotesModal = () => {
    setNotesDraft(config.extraNotes);
    setNotesModalOpen(true);
  };

  const saveNotesModal = () => {
    setConfig((p) => ({ ...p, extraNotes: notesDraft }));
    setNotesModalOpen(false);
  };

  // --- Domain Modal ---
  const openAddDomain = () => {
    setDomainDraft('');
    setDomainModalOpen(true);
  };

  const saveDomainModal = () => {
    const cleaned = domainDraft
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');
    if (!cleaned) return;
    if (!config.allowedDomains.includes(cleaned)) {
      setConfig((p) => ({
        ...p,
        allowedDomains: [...p.allowedDomains, cleaned],
      }));
    }
    setDomainModalOpen(false);
  };

  const removeDomain = (domain: string) => {
    setConfig((p) => ({
      ...p,
      allowedDomains: p.allowedDomains.filter((d) => d !== domain),
    }));
  };

  // --- Booking & Email Handlers ---
  const toggleBookingDay = (day: WeekdayCode) => {
    setConfig((p) => {
      const exists = p.bookingDays.includes(day);
      const nextDays = exists
        ? p.bookingDays.filter((d) => d !== day)
        : WEEKDAYS.filter((d) => d === day || p.bookingDays.includes(d));
      return { ...p, bookingDays: nextDays };
    });
  };

  const handleTestEmail = async () => {
    if (testingEmail) return;
    setTestingEmail(true);
    setEmailTestResult(null);

    const target =
      config.emailMode === 'custom_smtp'
        ? config.smtpUser || config.notificationEmail || undefined
        : config.notificationEmail || undefined;

    try {
      const res = await sendTestEmailRequest(target);
      setEmailTestResult(res.message);
      if (res.sent) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
      setTimeout(() => setEmailTestResult(null), 4500);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to send test email.';
      setEmailTestResult(msg);
      toast.error(msg);
      setTimeout(() => setEmailTestResult(null), 4500);
    } finally {
      setTestingEmail(false);
    }
  };

  const handleCopyHostedLink = () => {
    const url = `https://voice.velotexa.com/a/${config.slug}`;
    void navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    toast.success('Hosted receptionist link copied.');
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const previewSenderName = config.brandName.trim() || 'Your Company';
  const previewInitial = previewSenderName.charAt(0).toUpperCase();
  const previewReplyTo =
    config.notificationEmail.trim() ||
    config.contactEmail.trim() ||
    'hello@yourcompany.com';
  const previewFromAddress =
    config.emailMode === 'custom_smtp'
      ? config.smtpUser.trim() || previewReplyTo
      : 'bookings@velotexa.com';

  const knowledgeCount =
    config.services.length + config.faqs.length + config.aiRules.length;

  const TABS: {
    id: SetupSectionTab;
    label: string;
    icon: typeof Building2;
    count?: number;
  }[] = [
    { id: 'profile', label: 'Profile & Voice', icon: Building2 },
    {
      id: 'knowledge',
      label: 'Knowledge Base',
      icon: BookOpen,
      count: knowledgeCount,
    },
    { id: 'booking', label: 'Booking & Email', icon: Calendar },
    {
      id: 'security',
      label: 'Security',
      icon: Lock,
      count: config.allowedDomains.length,
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Clean Horizontal Sub-Tabs (No Heavy Box) */}
      <div
        role="tablist"
        aria-label="Assistant setup sections"
        className="flex items-center gap-1 overflow-x-auto overflow-y-hidden no-scrollbar border-b border-[var(--glass-border)]"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(tab.id)}
              className={cn(
                'relative flex items-center gap-2 px-4 py-3 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer -mb-px border-b-2',
                active
                  ? 'border-brand text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4',
                  active ? 'text-brand' : 'text-[var(--text-muted)]',
                )}
              />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] leading-none',
                    active
                      ? 'bg-brand-soft text-brand-accent'
                      : 'bg-[var(--pill-bg)] text-[var(--text-muted)]',
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROFILE & VOICE */}
      {section === 'profile' && (
        <div className="divide-y divide-[var(--dash-divider)]">
          {/* Company Identity */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8">
            <div className="lg:col-span-4 space-y-1">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Company Identity
              </h2>
              <p className="text-[13px] text-[var(--text-muted)]">
                Core details your AI receptionist shares with callers.
              </p>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Company Name" htmlFor="cfg-brand">
                  <Input
                    id="cfg-brand"
                    inputSize="md"
                    type="text"
                    value={config.brandName}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, brandName: e.target.value }))
                    }
                  />
                </FormField>

                <FormField label="Website URL" htmlFor="cfg-website">
                  <div className="relative">
                    <Globe className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="cfg-website"
                      inputSize="md"
                      type="url"
                      value={config.websiteUrl}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, websiteUrl: e.target.value }))
                      }
                      placeholder="https://yourcompany.com"
                      className="pl-9"
                    />
                  </div>
                </FormField>

                <FormField label="Hosted Receptionist Link" htmlFor="cfg-slug">
                  <div className="flex items-center h-10 rounded-xl bg-[var(--surface-elevated)] border border-[var(--glass-border)] pl-3 pr-1.5 text-[13px] focus-within:border-brand/70 focus-within:ring-2 focus-within:ring-brand/15 transition-colors">
                    <span className="text-[var(--text-muted)] select-none shrink-0">
                      voice.velotexa.com/a/
                    </span>
                    <input
                      id="cfg-slug"
                      type="text"
                      value={config.slug}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          slug: e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9-]/g, ''),
                        }))
                      }
                      className="flex-1 bg-transparent focus:outline-none min-w-0 font-medium text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      onClick={handleCopyHostedLink}
                      aria-label="Copy hosted receptionist link"
                      className="h-7 w-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors cursor-pointer shrink-0"
                    >
                      {copiedLink ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <a
                      href={`/a/${config.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open hosted receptionist link"
                      className="h-7 w-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors shrink-0"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </FormField>

                <FormField label="Timezone" htmlFor="cfg-tz">
                  <Input
                    id="cfg-tz"
                    inputSize="md"
                    type="text"
                    value={config.timezone}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, timezone: e.target.value }))
                    }
                  />
                </FormField>

                <FormField label="Location" htmlFor="cfg-location">
                  <Input
                    id="cfg-location"
                    inputSize="md"
                    type="text"
                    value={config.location}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, location: e.target.value }))
                    }
                  />
                </FormField>

                <FormField label="Working Hours" htmlFor="cfg-hours">
                  <Input
                    id="cfg-hours"
                    inputSize="md"
                    type="text"
                    value={config.workingHours}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, workingHours: e.target.value }))
                    }
                  />
                </FormField>

                <FormField label="Contact Email" htmlFor="cfg-email">
                  <Input
                    id="cfg-email"
                    inputSize="md"
                    type="email"
                    value={config.contactEmail}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, contactEmail: e.target.value }))
                    }
                  />
                </FormField>

                <FormField label="Contact Phone" htmlFor="cfg-phone">
                  <Input
                    id="cfg-phone"
                    inputSize="md"
                    type="text"
                    value={config.contactPhone}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, contactPhone: e.target.value }))
                    }
                  />
                </FormField>
              </div>

              <FormField label="Company Summary" htmlFor="cfg-summary">
                <Textarea
                  id="cfg-summary"
                  rows={3}
                  value={config.companySummary}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, companySummary: e.target.value }))
                  }
                />
              </FormField>
            </div>
          </section>

          {/* Receptionist Voice */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8">
            <div className="lg:col-span-4 space-y-1">
              <div className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-brand" />
                <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Receptionist Voice
                </h2>
              </div>
              <p className="text-[13px] text-[var(--text-muted)]">
                Choose one of 8 Gemini Live neural voices.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GEMINI_VOICE_OPTIONS.map((v) => {
                  const selected = config.voiceName === v.name;
                  return (
                    <button
                      key={v.name}
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({ ...p, voiceName: v.name }))
                      }
                      className={cn(
                        'flex items-start gap-3 rounded-xl px-4 py-3 text-left border transition-colors cursor-pointer',
                        selected
                          ? 'bg-brand-soft border-brand'
                          : 'bg-transparent border-[var(--glass-border)] hover:bg-[var(--pill-bg)]',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-1 h-4 w-4 rounded-full border flex items-center justify-center shrink-0',
                          selected
                            ? 'border-brand bg-brand'
                            : 'border-[var(--text-muted)]',
                        )}
                      >
                        {selected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                            {v.name}
                          </span>
                          <Badge variant="soft" tone={selected ? 'brand' : 'neutral'}>
                            {v.gender}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                          {v.tone}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: KNOWLEDGE BASE (Clean Lists + Modals) */}
      {section === 'knowledge' && (
        <div className="divide-y divide-[var(--dash-divider)]">
          {/* Prompt Capacity Bar */}
          {typeof config.compiledPromptLength === 'number' && (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 text-[12px]">
              <span className="text-[var(--text-secondary)]">
                Compiled AI Knowledge Size
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[var(--text-primary)]">
                  {config.compiledPromptLength.toLocaleString()} / 12,000 chars
                </span>
                <Badge
                  tone={
                    config.compiledPromptLength > 10_000 ? 'warning' : 'success'
                  }
                >
                  {config.compiledPromptLength > 10_000
                    ? 'Near Limit'
                    : 'Fast Voice'}
                </Badge>
              </div>
            </div>
          )}

          {/* Services List */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8">
            <div className="lg:col-span-4 space-y-3">
              <div className="space-y-1">
                <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Services
                </h2>
                <p className="text-[13px] text-[var(--text-muted)]">
                  What your company offers and typical timelines.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={openAddService}>
                <Plus className="h-4 w-4" />
                <span>Add Service</span>
              </Button>
            </div>

            <div className="lg:col-span-8">
              {config.services.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-[var(--glass-border)] rounded-xl">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    No services added yet.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--dash-divider)] border-t border-b border-[var(--glass-border)]">
                  {config.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex items-start justify-between gap-4 py-3.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] font-medium text-[var(--text-primary)]">
                            {srv.name}
                          </span>
                          {srv.timeline && (
                            <Badge variant="soft" tone="neutral">{srv.timeline}</Badge>
                          )}
                        </div>
                        {srv.description && (
                          <p className="text-[13px] text-[var(--text-secondary)] line-clamp-2">
                            {srv.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditService(srv)}
                          aria-label={`Edit ${srv.name}`}
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteService(srv.id)}
                          aria-label={`Delete ${srv.name}`}
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* FAQs List */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-8">
            <div className="lg:col-span-4 space-y-3">
              <div className="space-y-1">
                <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Frequently Asked Questions
                </h2>
                <p className="text-[13px] text-[var(--text-muted)]">
                  Exact answers for common visitor questions.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={openAddFaq}>
                <Plus className="h-4 w-4" />
                <span>Add FAQ</span>
              </Button>
            </div>

            <div className="lg:col-span-8">
              {config.faqs.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-[var(--glass-border)] rounded-xl">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    No FAQs added yet.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--dash-divider)] border-t border-b border-[var(--glass-border)]">
                  {config.faqs.map((faq) => (
                    <div
                      key={faq.id}
                      className="flex items-start justify-between gap-4 py-3.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-[14px] font-medium text-[var(--text-primary)]">
                          {faq.question}
                        </p>
                        <p className="text-[13px] text-[var(--text-secondary)] line-clamp-2">
                          {faq.answer}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditFaq(faq)}
                          aria-label="Edit FAQ"
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteFaq(faq.id)}
                          aria-label="Delete FAQ"
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* AI Guardrails */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-8">
            <div className="lg:col-span-4 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-brand" />
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    AI Guardrails
                  </h2>
                </div>
                <p className="text-[13px] text-[var(--text-muted)]">
                  Strict rules the receptionist must never break.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={openAddRule}>
                <Plus className="h-4 w-4" />
                <span>Add Rule</span>
              </Button>
            </div>

            <div className="lg:col-span-8">
              {config.aiRules.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-[var(--glass-border)] rounded-xl">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    No guardrails configured.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--dash-divider)] border-t border-b border-[var(--glass-border)]">
                  {config.aiRules.map((rule, idx) => (
                    <div
                      key={`${rule}-${idx}`}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="text-[12px] font-mono text-[var(--text-muted)] mt-0.5">
                          0{idx + 1}
                        </span>
                        <p className="text-[13px] text-[var(--text-primary)]">
                          {rule}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditRule(idx, rule)}
                          aria-label="Edit rule"
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRule(idx)}
                          aria-label="Delete rule"
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Optional Extra Notes Row */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8">
            <div className="lg:col-span-4 space-y-1">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[var(--text-muted)]" />
                <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Extra Notes (Optional)
                </h2>
              </div>
              <p className="text-[13px] text-[var(--text-muted)]">
                Additional policies or raw markdown context.
              </p>
            </div>

            <div className="lg:col-span-8 flex items-center justify-between gap-4">
              <span className="text-[13px] text-[var(--text-secondary)]">
                {config.extraNotes.trim()
                  ? `${config.extraNotes.trim().length} characters configured`
                  : 'No extra notes added'}
              </span>
              <Button variant="secondary" size="sm" onClick={openNotesModal}>
                <Pencil className="h-3.5 w-3.5" />
                <span>{config.extraNotes.trim() ? 'Edit Notes' : 'Add Notes'}</span>
              </Button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: BOOKING & EMAIL (2-Column Split + Live Inbox Preview) */}
      {section === 'booking' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Left: Controls */}
          <div className="xl:col-span-7 divide-y divide-[var(--dash-divider)]">
            {/* Schedule */}
            <section className="space-y-5 pb-8">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Meeting Booking Schedule
                  </h2>
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Built-in white-label slots with zero third-party branding.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={config.bookingEnabled}
                  onClick={() =>
                    setConfig((p) => ({
                      ...p,
                      bookingEnabled: !p.bookingEnabled,
                    }))
                  }
                  className="flex items-center gap-2.5 text-[13px] font-medium cursor-pointer"
                >
                  <span className="text-[var(--text-secondary)]">
                    {config.bookingEnabled ? 'Active' : 'Paused'}
                  </span>
                  <span
                    className={cn(
                      'relative inline-flex h-6 w-11 items-center rounded-full border transition-colors',
                      config.bookingEnabled
                        ? 'bg-brand border-brand'
                        : 'bg-[var(--pill-bg)] border-[var(--glass-border)]',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-4 w-4 rounded-full bg-white transition-transform',
                        config.bookingEnabled
                          ? 'translate-x-5'
                          : 'translate-x-1',
                      )}
                    />
                  </span>
                </button>
              </div>

              {config.bookingEnabled && (
                <div className="space-y-4">
                  <FormField label="Available Days">
                    <div className="flex flex-wrap gap-1.5">
                      {WEEKDAYS.map((day) => {
                        const active = config.bookingDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleBookingDay(day)}
                            className={cn(
                              'h-9 px-3.5 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer',
                              active
                                ? 'bg-brand text-white border-brand'
                                : 'bg-transparent text-[var(--text-secondary)] border-[var(--glass-border)] hover:bg-[var(--pill-bg)]',
                            )}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </FormField>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormField label="Start Time" htmlFor="cfg-book-start">
                      <Input
                        id="cfg-book-start"
                        inputSize="md"
                        type="time"
                        value={config.bookingStartTime}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            bookingStartTime: e.target.value,
                          }))
                        }
                      />
                    </FormField>

                    <FormField label="End Time" htmlFor="cfg-book-end">
                      <Input
                        id="cfg-book-end"
                        inputSize="md"
                        type="time"
                        value={config.bookingEndTime}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            bookingEndTime: e.target.value,
                          }))
                        }
                      />
                    </FormField>

                    <FormField label="Slot Duration">
                      <div className="grid grid-cols-4 gap-1">
                        {DURATION_OPTIONS.map((mins) => {
                          const selected =
                            config.bookingDurationMinutes === mins;
                          return (
                            <button
                              key={mins}
                              type="button"
                              onClick={() =>
                                setConfig((p) => ({
                                  ...p,
                                  bookingDurationMinutes: mins,
                                }))
                              }
                              className={cn(
                                'h-10 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer',
                                selected
                                  ? 'bg-brand text-white border-brand'
                                  : 'bg-transparent text-[var(--text-secondary)] border-[var(--glass-border)] hover:bg-[var(--pill-bg)]',
                              )}
                            >
                              {mins}m
                            </button>
                          );
                        })}
                      </div>
                    </FormField>
                  </div>

                  <FormField
                    label="Default Video Meeting Room URL"
                    htmlFor="cfg-meet-url"
                    hint="Optional"
                  >
                    <div className="relative">
                      <Video className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="cfg-meet-url"
                        inputSize="md"
                        type="url"
                        value={config.staticMeetingUrl}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            staticMeetingUrl: e.target.value,
                          }))
                        }
                        placeholder="https://meet.google.com/your-room-link"
                        className="pl-9"
                      />
                    </div>
                  </FormField>

                  <div className="flex items-center justify-between gap-3 pt-1 text-[12px] text-[var(--text-muted)]">
                    <span>
                      Direct Google Calendar OAuth (auto-unique Google Meet
                      links &amp; busy-slot sync)
                    </span>
                    <Badge variant="soft" tone="neutral">Stage 2</Badge>
                  </div>
                </div>
              )}
            </section>

            {/* Email Delivery */}
            <section className="space-y-5 pt-8">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-brand" />
                    <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                      Email Delivery
                    </h2>
                  </div>
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Choose how booking confirmations reach visitors.
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleTestEmail}
                  disabled={testingEmail}
                >
                  {testingEmail ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" />
                      <span>Sending…</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Send Test</span>
                    </>
                  )}
                </Button>
              </div>

              {emailTestResult && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2 text-[13px] text-emerald-700 dark:text-emerald-300">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{emailTestResult}</span>
                </div>
              )}

              {/* Segmented Mode Selector */}
              <div className="inline-flex rounded-xl bg-[var(--pill-bg)] p-1 border border-[var(--glass-border)]">
                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({ ...p, emailMode: 'platform' }))
                  }
                  className={cn(
                    'px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                    config.emailMode === 'platform'
                      ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  Platform Verified Email
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({ ...p, emailMode: 'custom_smtp' }))
                  }
                  className={cn(
                    'px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                    config.emailMode === 'custom_smtp'
                      ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  Custom Company SMTP
                </button>
              </div>

              {config.emailMode === 'platform' ? (
                <FormField
                  label="Notification & Reply-To Email"
                  htmlFor="cfg-notif-email"
                  hint="Replies go directly here"
                >
                  <Input
                    id="cfg-notif-email"
                    inputSize="md"
                    type="email"
                    value={config.notificationEmail}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        notificationEmail: e.target.value,
                      }))
                    }
                    placeholder="sales@yourcompany.com"
                  />
                </FormField>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="SMTP Host" htmlFor="cfg-smtp-host">
                    <Input
                      id="cfg-smtp-host"
                      inputSize="md"
                      type="text"
                      value={config.smtpHost}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, smtpHost: e.target.value }))
                      }
                      placeholder="smtp.hostinger.com"
                    />
                  </FormField>

                  <FormField label="SMTP Port" htmlFor="cfg-smtp-port">
                    <Input
                      id="cfg-smtp-port"
                      inputSize="md"
                      type="text"
                      value={config.smtpPort}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, smtpPort: e.target.value }))
                      }
                      placeholder="465"
                    />
                  </FormField>

                  <FormField
                    label="Company Email (Username)"
                    htmlFor="cfg-smtp-user"
                  >
                    <Input
                      id="cfg-smtp-user"
                      inputSize="md"
                      type="email"
                      value={config.smtpUser}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, smtpUser: e.target.value }))
                      }
                      placeholder="sales@yourcompany.com"
                    />
                  </FormField>

                  <FormField
                    label="App Password"
                    htmlFor="cfg-smtp-pass"
                    hint={
                      config.hasSmtpPassword
                        ? 'Saved (AES-256 encrypted)'
                        : 'AES-256 encrypted'
                    }
                  >
                    <Input
                      id="cfg-smtp-pass"
                      inputSize="md"
                      type="password"
                      value={config.smtpPassword}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          smtpPassword: e.target.value,
                        }))
                      }
                      placeholder={
                        config.hasSmtpPassword
                          ? 'Leave blank to keep saved password'
                          : '••••••••••••••••'
                      }
                    />
                  </FormField>
                </div>
              )}
            </section>
          </div>

          {/* Right: Realistic Sticky Visitor Inbox Preview */}
          <aside className="xl:col-span-5 xl:sticky xl:top-6">
            <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--glass-border)] bg-[var(--dash-table-head)]">
                <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Visitor Email Preview
                </span>
                <Badge variant="soft" tone="success">White-Label</Badge>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-brand text-white text-[14px] font-semibold flex items-center justify-center shrink-0">
                    {previewInitial}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5 text-[12px]">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                      {previewSenderName}
                    </p>
                    <p className="text-[var(--text-muted)] truncate">
                      &lt;{previewFromAddress}&gt;
                    </p>
                    <p className="text-[var(--text-muted)] truncate">
                      Reply-To: {previewReplyTo}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--glass-border)] space-y-3">
                  <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                    Meeting Confirmed with {previewSenderName}
                  </p>
                  <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                    Hi Nusrat, your {config.bookingDurationMinutes}-minute
                    discovery call with {previewSenderName} is confirmed for{' '}
                    <span className="font-medium text-[var(--text-primary)]">
                      Thursday at 11:00 AM ({config.timezone})
                    </span>
                    .
                  </p>

                  {config.staticMeetingUrl.trim() && (
                    <div className="pt-1">
                      <span className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-[12px] font-medium text-white">
                        <Video className="h-3.5 w-3.5" />
                        <span>Join Video Meeting</span>
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2 text-[12px] text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-1.5">
                      <Paperclip className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      <span className="font-mono text-[11px]">invite.ics</span>
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Adds to Google / Outlook / Apple Calendar
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 4: SECURITY */}
      {section === 'security' && (
        <div className="divide-y divide-[var(--dash-divider)]">
          {/* Assistant Live Status */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8">
            <div className="lg:col-span-4 space-y-1">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Assistant Status
              </h2>
              <p className="text-[13px] text-[var(--text-muted)]">
                Pause or resume your receptionist across widget and hosted link.
              </p>
            </div>

            <div className="lg:col-span-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'h-2.5 w-2.5 rounded-full',
                    config.isActive ? 'bg-emerald-500' : 'bg-amber-500',
                  )}
                />
                <span className="text-[14px] font-medium text-[var(--text-primary)]">
                  {config.isActive
                    ? 'Active and answering visitors'
                    : 'Paused (widget hidden)'}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={config.isActive}
                onClick={() =>
                  setConfig((p) => ({ ...p, isActive: !p.isActive }))
                }
                className={cn(
                  'relative inline-flex h-6 w-11 items-center rounded-full border transition-colors cursor-pointer',
                  config.isActive
                    ? 'bg-brand border-brand'
                    : 'bg-[var(--pill-bg)] border-[var(--glass-border)]',
                )}
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 rounded-full bg-white transition-transform',
                    config.isActive ? 'translate-x-5' : 'translate-x-1',
                  )}
                />
              </button>
            </div>
          </section>

          {/* Allowed Website Domains */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8">
            <div className="lg:col-span-4 space-y-3">
              <div className="space-y-1">
                <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Allowed Website Domains
                </h2>
                <p className="text-[13px] text-[var(--text-muted)]">
                  Only websites listed here can load your embed widget.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={openAddDomain}>
                <Plus className="h-4 w-4" />
                <span>Add Domain</span>
              </Button>
            </div>

            <div className="lg:col-span-8">
              {config.allowedDomains.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-[var(--glass-border)] rounded-xl">
                  <p className="text-[13px] text-[var(--text-muted)]">
                    No domains locked yet. Add your company domain to prevent
                    unauthorized widget usage.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--dash-divider)] border-t border-b border-[var(--glass-border)]">
                  {config.allowedDomains.map((domain) => (
                    <div
                      key={domain}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Globe className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                        <span className="text-[14px] font-mono text-[var(--text-primary)] truncate">
                          {domain}
                        </span>
                        <Badge variant="soft" tone="success">Allowed</Badge>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDomain(domain)}
                        aria-label={`Remove ${domain}`}
                        className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* SMART STICKY BOTTOM BAR (Appears ONLY on unsaved changes, error, or save notice) */}
      {(isDirty || savedNotice || saveError) && (
        <div className="sticky bottom-4 z-30 flex justify-end pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] px-4 py-2.5 shadow-lg">
            {saveError ? (
              <span className="text-[13px] font-medium text-red-600 dark:text-red-400">
                {saveError}
              </span>
            ) : null}
            {savedNotice && !isDirty && !saveError ? (
              <div className="flex items-center gap-2 text-[13px] font-medium text-emerald-600 dark:text-emerald-400 px-1">
                <Check className="h-4 w-4" />
                <span>Changes saved</span>
              </div>
            ) : (
              <>
                {!saveError && (
                  <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                    Unsaved changes
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDiscard}
                  disabled={saving}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Discard</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onSave}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Saving…</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD / EDIT SERVICE */}
      <Modal
        open={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title={editingServiceId ? 'Edit Service' : 'Add Service'}
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setServiceModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={saveServiceModal}
              disabled={!serviceDraft.name.trim()}
            >
              {editingServiceId ? 'Update Service' : 'Add Service'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Service Name" htmlFor="modal-srv-name">
            <Input
              id="modal-srv-name"
              inputSize="md"
              type="text"
              value={serviceDraft.name}
              onChange={(e) =>
                setServiceDraft((d) => ({ ...d, name: e.target.value }))
              }
              placeholder="e.g. Custom Web Development"
            />
          </FormField>
          <FormField
            label="Typical Timeline"
            htmlFor="modal-srv-time"
            hint="Optional"
          >
            <Input
              id="modal-srv-time"
              inputSize="md"
              type="text"
              value={serviceDraft.timeline}
              onChange={(e) =>
                setServiceDraft((d) => ({ ...d, timeline: e.target.value }))
              }
              placeholder="e.g. 2–6 weeks"
            />
          </FormField>
          <FormField label="Description" htmlFor="modal-srv-desc">
            <Textarea
              id="modal-srv-desc"
              rows={3}
              value={serviceDraft.description}
              onChange={(e) =>
                setServiceDraft((d) => ({ ...d, description: e.target.value }))
              }
              placeholder="Briefly explain what is included in this service..."
            />
          </FormField>
        </div>
      </Modal>

      {/* MODAL 2: ADD / EDIT FAQ */}
      <Modal
        open={faqModalOpen}
        onClose={() => setFaqModalOpen(false)}
        title={editingFaqId ? 'Edit FAQ' : 'Add FAQ'}
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFaqModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={saveFaqModal}
              disabled={!faqDraft.question.trim() || !faqDraft.answer.trim()}
            >
              {editingFaqId ? 'Update FAQ' : 'Add FAQ'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Visitor Question" htmlFor="modal-faq-q">
            <Input
              id="modal-faq-q"
              inputSize="md"
              type="text"
              value={faqDraft.question}
              onChange={(e) =>
                setFaqDraft((d) => ({ ...d, question: e.target.value }))
              }
              placeholder="e.g. How does pricing work?"
            />
          </FormField>
          <FormField label="Assistant Answer" htmlFor="modal-faq-a">
            <Textarea
              id="modal-faq-a"
              rows={4}
              value={faqDraft.answer}
              onChange={(e) =>
                setFaqDraft((d) => ({ ...d, answer: e.target.value }))
              }
              placeholder="Write the exact answer the receptionist should give..."
            />
          </FormField>
        </div>
      </Modal>

      {/* MODAL 3: ADD / EDIT AI RULE */}
      <Modal
        open={ruleModalOpen}
        onClose={() => setRuleModalOpen(false)}
        title={editingRuleIdx !== null ? 'Edit AI Guardrail' : 'Add AI Guardrail'}
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setRuleModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={saveRuleModal}
              disabled={!ruleDraft.trim()}
            >
              {editingRuleIdx !== null ? 'Update Rule' : 'Add Rule'}
            </Button>
          </>
        }
      >
        <FormField label="Rule Instruction" htmlFor="modal-rule">
          <Textarea
            id="modal-rule"
            rows={3}
            value={ruleDraft}
            onChange={(e) => setRuleDraft(e.target.value)}
            placeholder="e.g. Never quote fixed prices; offer a free discovery call."
          />
        </FormField>
      </Modal>

      {/* MODAL 4: EXTRA NOTES */}
      <Modal
        open={notesModalOpen}
        onClose={() => setNotesModalOpen(false)}
        title="Extra Notes / Raw Markdown"
        maxWidth="lg"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setNotesModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={saveNotesModal}>
              Apply Notes
            </Button>
          </>
        }
      >
        <FormField label="Additional Company Context" htmlFor="modal-notes">
          <Textarea
            id="modal-notes"
            rows={8}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            placeholder="Optional policies, links, or markdown notes..."
            className="font-mono text-[13px]"
          />
        </FormField>
      </Modal>

      {/* MODAL 5: ADD ALLOWED DOMAIN */}
      <Modal
        open={domainModalOpen}
        onClose={() => setDomainModalOpen(false)}
        title="Add Allowed Domain"
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDomainModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={saveDomainModal}
              disabled={!domainDraft.trim()}
            >
              Add Domain
            </Button>
          </>
        }
      >
        <FormField
          label="Website Domain or Local Dev Host"
          htmlFor="modal-domain"
          hint="Supports ports for localhost (e.g. localhost:5173)"
        >
          <Input
            id="modal-domain"
            inputSize="md"
            type="text"
            value={domainDraft}
            onChange={(e) => setDomainDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                saveDomainModal();
              }
            }}
            placeholder="yourcompany.com or localhost:5173"
          />
        </FormField>
      </Modal>
    </div>
  );
}

const AssistantSetupTab = memo(AssistantSetupTabComponent);
export default AssistantSetupTab;
