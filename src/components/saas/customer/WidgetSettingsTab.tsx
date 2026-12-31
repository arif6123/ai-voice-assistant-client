'use client';

import {
  memo,
  useCallback,
  useDeferredValue,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  Bot,
  Check,
  MessageCircle,
  MessageSquare,
  Mic,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import WidgetLivePreview from '@/components/saas/customer/WidgetLivePreview';
import {
  areWidgetSettingsEqual,
  BRAND_COLOR_PRESETS,
  createDefaultWidgetSettings,
  getContrastInk,
  normalizeHexColor,
  type AvatarMode,
  type ChannelMode,
  type LauncherIconType,
  type LauncherStyle,
  type WidgetPosition,
  type WidgetSettingsDraft,
  type WidgetThemeMode,
} from '@/components/saas/customer/widget-settings-types';
import { Input, Textarea } from '@/components/ui/Input';
import { cn } from '@/lib/cn';

interface WidgetSettingsTabProps {
  brandName: string;
  bookingEnabled: boolean;
}

const SECTION_LINKS = [
  { id: 'ws-channels', label: 'Channels' },
  { id: 'ws-appearance', label: 'Appearance' },
  { id: 'ws-greeting', label: 'Greeting' },
  { id: 'ws-behavior', label: 'Behavior' },
] as const;

const CHANNEL_CARDS: readonly {
  id: ChannelMode;
  title: string;
  desc: string;
  icon: typeof Mic;
}[] = [
  {
    id: 'hybrid',
    title: 'Voice + Chat',
    desc: 'Full live audio and text',
    icon: MessageSquare,
  },
  {
    id: 'chat_only',
    title: 'Chat Only',
    desc: 'Disable voice calls',
    icon: MessageCircle,
  },
  {
    id: 'voice_only',
    title: 'Voice Only',
    desc: 'Audio-first receptionist',
    icon: Mic,
  },
];

const DEFAULT_VIEW_OPTIONS: readonly { value: 'chat' | 'voice'; label: ReactNode }[] = [
  { value: 'chat', label: 'Chat First' },
  { value: 'voice', label: 'Voice First' },
];

const VOICE_DURATION_OPTIONS: readonly { value: 3 | 5 | 10 | 15; label: ReactNode }[] = [
  { value: 3, label: '3m' },
  { value: 5, label: '5m' },
  { value: 10, label: '10m' },
  { value: 15, label: '15m' },
];

const THEME_MODE_OPTIONS: readonly { value: WidgetThemeMode; label: ReactNode }[] = [
  { value: 'auto', label: 'Auto (Match Site)' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const POSITION_OPTIONS: readonly { id: WidgetPosition; label: string }[] = [
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'bottom-right', label: 'Bottom Right' },
];

const LAUNCHER_STYLE_OPTIONS: readonly { value: LauncherStyle; label: ReactNode }[] = [
  { value: 'icon', label: 'Circle' },
  { value: 'pill', label: 'Pill with Label' },
];

const LAUNCHER_ICON_OPTIONS: readonly { value: LauncherIconType; label: ReactNode }[] = [
  {
    value: 'mic',
    label: (
      <>
        <Mic className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Mic</span>
      </>
    ),
  },
  {
    value: 'chat',
    label: (
      <>
        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Chat</span>
      </>
    ),
  },
  {
    value: 'bot',
    label: (
      <>
        <Bot className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Bot</span>
      </>
    ),
  },
];

const AVATAR_MODE_OPTIONS: readonly { value: AvatarMode; label: ReactNode }[] = [
  { value: 'bot', label: 'Bot Icon' },
  { value: 'initials', label: 'Initials' },
  { value: 'logo', label: 'Logo URL' },
];

const NUDGE_DELAY_OPTIONS: readonly { value: 3 | 5 | 10; label: ReactNode }[] = [
  { value: 3, label: '3s' },
  { value: 5, label: '5s' },
  { value: 10, label: '10s' },
];

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
        checked
          ? 'bg-[var(--text-primary)] border-[var(--text-primary)]'
          : 'bg-[var(--pill-active-bg)] border-[var(--glass-border)]',
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 rounded-full bg-[var(--surface-elevated)] transition-transform duration-150',
          checked ? 'translate-x-[20px]' : 'translate-x-[2px]',
        )}
      />
    </button>
  );
}

function SegmentedControl<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
  className,
}: {
  value: T;
  options: readonly { value: T; label: ReactNode }[];
  onChange: (next: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-[var(--pill-bg)] border border-[var(--glass-border)] p-0.5',
        className,
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-all cursor-pointer',
              active
                ? 'bg-[var(--dash-nav-active-bg)] text-[var(--text-primary)] shadow-[var(--dash-nav-active-shadow)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function SettingRow({
  title,
  description,
  control,
}: {
  title: ReactNode;
  description?: string;
  control: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="min-w-0 space-y-0.5">
        <div className="text-[13.5px] font-medium text-[var(--text-primary)] flex items-center gap-2">
          {title}
        </div>
        {description && (
          <p className="text-[12.5px] leading-relaxed text-[var(--text-muted)]">
            {description}
          </p>
        )}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

function WidgetSettingsTabComponent({
  brandName,
  bookingEnabled,
}: WidgetSettingsTabProps) {
  const defaultDraft = useMemo(
    () => createDefaultWidgetSettings(brandName, bookingEnabled),
    [brandName, bookingEnabled],
  );
  const [settings, setSettings] = useState<WidgetSettingsDraft>(defaultDraft);
  const deferredSettings = useDeferredValue(settings);
  const [hexDraft, setHexDraft] = useState(defaultDraft.primaryColor);
  const [newStarter, setNewStarter] = useState('');

  const isModified = useMemo(
    () => !areWidgetSettingsEqual(settings, defaultDraft),
    [settings, defaultDraft],
  );

  const normalizedAccent = normalizeHexColor(settings.primaryColor) ?? '#F97316';
  const contrastInfo = useMemo(
    () => getContrastInk(normalizedAccent),
    [normalizedAccent],
  );

  const update = useCallback(
    <K extends keyof WidgetSettingsDraft>(key: K, value: WidgetSettingsDraft[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleResumeWidget = useCallback(() => {
    setSettings((prev) => ({ ...prev, isActive: true }));
  }, []);

  const applyColor = (hex: string) => {
    const valid = normalizeHexColor(hex);
    if (!valid) return;
    setHexDraft(valid);
    update('primaryColor', valid);
  };

  const handleHexInputChange = (raw: string) => {
    setHexDraft(raw.toUpperCase());
    const valid = normalizeHexColor(raw);
    if (valid) {
      update('primaryColor', valid);
    }
  };

  const handleHexInputBlur = () => {
    const valid = normalizeHexColor(hexDraft);
    setHexDraft(valid ?? normalizedAccent);
  };

  const handleAddStarter = () => {
    const cleaned = newStarter.trim();
    if (!cleaned || settings.quickReplies.length >= 4) return;
    update('quickReplies', [...settings.quickReplies, cleaned]);
    setNewStarter('');
  };

  const handleEditStarter = (index: number, nextValue: string) => {
    update(
      'quickReplies',
      settings.quickReplies.map((item, i) => (i === index ? nextValue : item)),
    );
  };

  const handleRemoveStarter = (index: number) => {
    update(
      'quickReplies',
      settings.quickReplies.filter((_, i) => i !== index),
    );
  };

  const handleReset = () => {
    setSettings(defaultDraft);
    setHexDraft(defaultDraft.primaryColor);
    setNewStarter('');
  };

  const jumpToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Slim Top Utility Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[var(--glass-border)]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--text-secondary)]">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
            <span>UI Preview · Not saved to server yet</span>
          </span>

          <nav
            aria-label="Widget settings sections"
            className="hidden sm:flex items-center gap-1 pl-1"
          >
            {SECTION_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToSection(item.id)}
                className="rounded-md px-2.5 py-1 text-[12px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={!isModified}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--glass-border)] bg-[var(--surface-elevated)] hover:bg-[var(--pill-bg)] disabled:opacity-45 disabled:cursor-not-allowed px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset defaults</span>
        </button>
      </div>

      {/* Main Split-Pane Studio Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left: Editorial Settings Column */}
        <div className="xl:col-span-7 divide-y divide-[var(--dash-divider)]">
          {/* Section 1: Channels & Availability */}
          <section id="ws-channels" className="scroll-mt-4 py-7 first:pt-1 space-y-6">
            <div className="space-y-1">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                Channels & Availability
              </h2>
              <p className="text-[13px] text-[var(--text-muted)]">
                Choose whether visitors can talk, type, or use both — enforced on server and widget.
              </p>
            </div>

            <SettingRow
              title={
                <>
                  <span>Widget Live</span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
                      settings.isActive
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                        : 'bg-[var(--pill-bg)] text-[var(--text-muted)]',
                    )}
                  >
                    <span
                      className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        settings.isActive ? 'bg-emerald-500' : 'bg-[var(--text-muted)]',
                      )}
                    />
                    {settings.isActive ? 'Live' : 'Paused'}
                  </span>
                </>
              }
              description="Pause the widget instantly without removing the embed script from your site."
              control={
                <Switch
                  checked={settings.isActive}
                  onChange={(next) => update('isActive', next)}
                  label="Toggle widget live status"
                />
              }
            />

            <div className="space-y-2.5">
              <label className="block text-[13.5px] font-medium text-[var(--text-primary)]">
                Interaction Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CHANNEL_CARDS.map((card) => {
                  const Icon = card.icon;
                  const active = settings.channelMode === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update('channelMode', card.id)}
                      className={cn(
                        'text-left rounded-xl border p-3.5 transition-all cursor-pointer space-y-2',
                        active
                          ? 'border-[var(--text-primary)] bg-[var(--surface-elevated)] ring-1 ring-[var(--text-primary)]/15'
                          : 'border-[var(--glass-border)] bg-[var(--surface-elevated)] hover:border-[var(--glass-border-hover)]',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'w-7 h-7 rounded-lg flex items-center justify-center border',
                            active
                              ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-bg)]'
                              : 'border-[var(--glass-border)] bg-[var(--pill-bg)] text-[var(--text-secondary)]',
                          )}
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        {active && (
                          <Check
                            className="w-3.5 h-3.5 text-[var(--text-primary)]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[13px] font-semibold text-[var(--text-primary)] leading-tight">
                          {card.title}
                        </p>
                        <p className="text-[11.5px] text-[var(--text-muted)] leading-snug">
                          {card.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {settings.channelMode === 'hybrid' && (
              <SettingRow
                title="Default Opening View"
                description="Which screen visitors see first when clicking the launcher."
                control={
                  <SegmentedControl<'chat' | 'voice'>
                    value={settings.defaultView}
                    onChange={(next) => update('defaultView', next)}
                    ariaLabel="Default opening view"
                    options={DEFAULT_VIEW_OPTIONS}
                  />
                }
              />
            )}

            {settings.channelMode !== 'chat_only' && (
              <SettingRow
                title="Max Voice Call Duration"
                description="Automatic cutoff to protect your monthly voice quota."
                control={
                  <SegmentedControl<3 | 5 | 10 | 15>
                    value={settings.maxVoiceDurationMinutes}
                    onChange={(next) => update('maxVoiceDurationMinutes', next)}
                    ariaLabel="Maximum voice call duration"
                    options={VOICE_DURATION_OPTIONS}
                  />
                }
              />
            )}

            <SettingRow
              title="Inline Meeting Booking"
              description="Let visitors pick a slot directly inside the widget."
              control={
                <Switch
                  checked={settings.bookingEnabled}
                  onChange={(next) => update('bookingEnabled', next)}
                  label="Toggle inline meeting booking"
                />
              }
            />
          </section>

          {/* Section 2: Appearance & Brand */}
          <section id="ws-appearance" className="scroll-mt-4 py-7 space-y-6">
            <div className="space-y-1">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                Appearance & Brand
              </h2>
              <p className="text-[13px] text-[var(--text-muted)]">
                Match your product palette, placement, and launcher style automatically.
              </p>
            </div>

            {/* Brand Accent Color */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[13.5px] font-medium text-[var(--text-primary)]">
                  Brand Accent Color
                </label>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: contrastInfo.ink }}
                  />
                  <span>
                    {contrastInfo.ratio}:1 · {contrastInfo.label}
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {BRAND_COLOR_PRESETS.map((preset) => {
                  const selected = normalizedAccent === preset.hex;
                  return (
                    <button
                      key={preset.hex}
                      type="button"
                      aria-pressed={selected}
                      title={preset.name}
                      aria-label={`Select ${preset.name}`}
                      onClick={() => applyColor(preset.hex)}
                      className={cn(
                        'w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer',
                        selected
                          ? 'ring-2 ring-offset-2 ring-[var(--text-primary)] ring-offset-[var(--surface-bg)] scale-105'
                          : 'hover:scale-105 ring-1 ring-black/10',
                      )}
                      style={{ backgroundColor: preset.hex }}
                    >
                      {selected && (
                        <Check
                          className="w-3.5 h-3.5"
                          style={{ color: preset.ink }}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}

                <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--glass-border)] bg-[var(--surface-elevated)] pl-1.5 pr-2.5 py-1">
                  <input
                    type="color"
                    data-search-input
                    aria-label="Custom brand color picker"
                    value={normalizedAccent}
                    onChange={(e) => applyColor(e.target.value)}
                    className="w-6 h-6 rounded-md border-0 bg-transparent p-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    data-search-input
                    aria-label="Brand color hex code"
                    value={hexDraft}
                    onChange={(e) => handleHexInputChange(e.target.value)}
                    onBlur={handleHexInputBlur}
                    maxLength={7}
                    className="w-[74px] bg-transparent border-0 text-[12.5px] font-mono text-[var(--text-primary)] outline-none uppercase"
                  />
                </div>
              </div>
            </div>

            {/* Widget Theme */}
            <SettingRow
              title="Widget Theme"
              description="Auto detects your host website light or dark mode dynamically."
              control={
                <SegmentedControl<WidgetThemeMode>
                  value={settings.themeMode}
                  onChange={(next) => update('themeMode', next)}
                  ariaLabel="Widget theme mode"
                  options={THEME_MODE_OPTIONS}
                />
              }
            />

            {/* Screen Position Visual Picker */}
            <div className="space-y-2.5">
              <label className="block text-[13.5px] font-medium text-[var(--text-primary)]">
                Screen Position
              </label>
              <div className="grid grid-cols-2 gap-3 max-w-[380px]">
                {POSITION_OPTIONS.map((pos) => {
                  const active = settings.position === pos.id;
                  return (
                    <button
                      key={pos.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update('position', pos.id)}
                      className={cn(
                        'rounded-xl border p-2.5 text-left transition-all cursor-pointer space-y-2',
                        active
                          ? 'border-[var(--text-primary)] bg-[var(--surface-elevated)] ring-1 ring-[var(--text-primary)]/15'
                          : 'border-[var(--glass-border)] bg-[var(--surface-elevated)] hover:border-[var(--glass-border-hover)]',
                      )}
                    >
                      <div className="relative h-14 rounded-lg bg-[var(--pill-bg)] border border-[var(--glass-border)] overflow-hidden">
                        <div className="h-3 border-b border-[var(--glass-border)] px-2 flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]/50" />
                          <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]/50" />
                          <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]/50" />
                        </div>
                        <span
                          className={cn(
                            'absolute bottom-1.5 w-3.5 h-3.5 rounded-full',
                            pos.id === 'bottom-left' ? 'left-1.5' : 'right-1.5',
                          )}
                          style={{ backgroundColor: normalizedAccent }}
                        />
                      </div>
                      <p className="text-[12px] font-medium text-[var(--text-primary)]">
                        {pos.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Launcher Button */}
            <div className="space-y-3.5">
              <SettingRow
                title="Launcher Style"
                description="Choose a compact circle or an inviting pill with short text."
                control={
                  <SegmentedControl<LauncherStyle>
                    value={settings.launcherStyle}
                    onChange={(next) => update('launcherStyle', next)}
                    ariaLabel="Launcher button style"
                    options={LAUNCHER_STYLE_OPTIONS}
                  />
                }
              />

              <SettingRow
                title="Launcher Icon"
                control={
                  <SegmentedControl<LauncherIconType>
                    value={settings.launcherIcon}
                    onChange={(next) => update('launcherIcon', next)}
                    ariaLabel="Launcher icon"
                    options={LAUNCHER_ICON_OPTIONS}
                  />
                }
              />

              {settings.launcherStyle === 'pill' && (
                <div className="max-w-[280px] space-y-1.5">
                  <label
                    htmlFor="ws-launcher-label"
                    className="block text-[12px] font-medium text-[var(--text-secondary)]"
                  >
                    Launcher Label
                  </label>
                  <Input
                    id="ws-launcher-label"
                    inputSize="md"
                    maxLength={24}
                    value={settings.launcherLabel}
                    onChange={(e) => update('launcherLabel', e.target.value)}
                    placeholder="Ask us"
                  />
                </div>
              )}
            </div>

            {/* Assistant Avatar */}
            <div className="space-y-3.5">
              <SettingRow
                title="Assistant Avatar"
                description="Shown in the widget header and next to assistant messages."
                control={
                  <SegmentedControl<AvatarMode>
                    value={settings.avatarMode}
                    onChange={(next) => update('avatarMode', next)}
                    ariaLabel="Assistant avatar mode"
                    options={AVATAR_MODE_OPTIONS}
                  />
                }
              />

              {settings.avatarMode === 'logo' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="ws-avatar-logo"
                    className="block text-[12px] font-medium text-[var(--text-secondary)]"
                  >
                    Logo Image URL
                  </label>
                  <Input
                    id="ws-avatar-logo"
                    inputSize="md"
                    type="url"
                    value={settings.avatarLogoUrl}
                    onChange={(e) => update('avatarLogoUrl', e.target.value)}
                    placeholder="https://yourcompany.com/logo.png"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Section 3: Greeting & Conversation Starters */}
          <section id="ws-greeting" className="scroll-mt-4 py-7 space-y-5">
            <div className="space-y-1">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                Greeting & Conversation Starters
              </h2>
              <p className="text-[13px] text-[var(--text-muted)]">
                Shape the first message and one-tap chips visitors see when opening the widget.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="ws-display-name"
                  className="block text-[12px] font-medium text-[var(--text-secondary)]"
                >
                  Display Name
                </label>
                <Input
                  id="ws-display-name"
                  inputSize="md"
                  maxLength={40}
                  value={settings.displayName}
                  onChange={(e) => update('displayName', e.target.value)}
                  placeholder="Company Advisor"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ws-status-text"
                  className="block text-[12px] font-medium text-[var(--text-secondary)]"
                >
                  Status Text
                </label>
                <Input
                  id="ws-status-text"
                  inputSize="md"
                  maxLength={32}
                  value={settings.statusText}
                  onChange={(e) => update('statusText', e.target.value)}
                  placeholder="Online Now"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="ws-welcome"
                  className="text-[12px] font-medium text-[var(--text-secondary)]"
                >
                  Welcome Message
                </label>
                <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  {settings.welcomeMessage.length} / 240
                </span>
              </div>
              <Textarea
                id="ws-welcome"
                rows={2}
                maxLength={240}
                value={settings.welcomeMessage}
                onChange={(e) => update('welcomeMessage', e.target.value)}
                placeholder="Hi! How can I help you today?"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Quick-Reply Starters
                </label>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {settings.quickReplies.length} / 4
                </span>
              </div>

              <div className="space-y-2">
                {settings.quickReplies.map((starter, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      inputSize="md"
                      value={starter}
                      maxLength={36}
                      aria-label={`Quick reply starter ${idx + 1}`}
                      onChange={(e) => handleEditStarter(idx, e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveStarter(idx)}
                      aria-label={`Remove starter ${idx + 1}`}
                      className="h-9 w-9 shrink-0 rounded-lg border border-[var(--glass-border)] bg-[var(--surface-elevated)] hover:bg-[var(--pill-bg)] text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <Input
                  inputSize="md"
                  value={newStarter}
                  maxLength={36}
                  disabled={settings.quickReplies.length >= 4}
                  placeholder={
                    settings.quickReplies.length >= 4
                      ? 'Maximum 4 starters reached'
                      : 'Add a quick-reply chip...'
                  }
                  onChange={(e) => setNewStarter(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddStarter();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddStarter}
                  disabled={!newStarter.trim() || settings.quickReplies.length >= 4}
                  className="h-9 px-3 shrink-0 rounded-lg border border-[var(--glass-border)] bg-[var(--surface-elevated)] hover:bg-[var(--pill-bg)] disabled:opacity-45 disabled:cursor-not-allowed text-[12.5px] font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ws-placeholder"
                className="block text-[12px] font-medium text-[var(--text-secondary)]"
              >
                Input Placeholder
              </label>
              <Input
                id="ws-placeholder"
                inputSize="md"
                maxLength={60}
                value={settings.inputPlaceholder}
                onChange={(e) => update('inputPlaceholder', e.target.value)}
                placeholder="Ask a question..."
              />
            </div>
          </section>

          {/* Section 4: Behavior & Branding */}
          <section id="ws-behavior" className="scroll-mt-4 py-7 space-y-6">
            <div className="space-y-1">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                Behavior & Branding
              </h2>
              <p className="text-[13px] text-[var(--text-muted)]">
                Fine-tune proactive visitor prompts and attribution.
              </p>
            </div>

            <div className="space-y-4">
              <SettingRow
                title="Proactive Greeting Nudge"
                description="Show a small dismissible tooltip beside the closed launcher button."
                control={
                  <Switch
                    checked={settings.showNudge}
                    onChange={(next) => update('showNudge', next)}
                    label="Toggle proactive greeting nudge"
                  />
                }
              />

              {settings.showNudge && (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-8 space-y-1.5">
                    <label
                      htmlFor="ws-nudge-text"
                      className="block text-[12px] font-medium text-[var(--text-secondary)]"
                    >
                      Nudge Message
                    </label>
                    <Input
                      id="ws-nudge-text"
                      inputSize="md"
                      maxLength={64}
                      value={settings.nudgeText}
                      onChange={(e) => update('nudgeText', e.target.value)}
                      placeholder="Need help? Ask me anything"
                    />
                  </div>
                  <div className="sm:col-span-4 space-y-1.5">
                    <span className="block text-[12px] font-medium text-[var(--text-secondary)]">
                      Show After
                    </span>
                    <SegmentedControl<3 | 5 | 10>
                      value={settings.nudgeDelaySeconds}
                      onChange={(next) => update('nudgeDelaySeconds', next)}
                      ariaLabel="Nudge delay seconds"
                      className="w-full justify-between"
                      options={NUDGE_DELAY_OPTIONS}
                    />
                  </div>
                </div>
              )}
            </div>

            <SettingRow
              title={
                <>
                  <span>Show &ldquo;Powered by velotexa&rdquo;</span>
                  <span className="rounded-md border border-[var(--glass-border)] bg-[var(--pill-bg)] px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[var(--text-secondary)]">
                    Pro
                  </span>
                </>
              }
              description="Remove Velotexa attribution on paid plans for a fully white-label widget."
              control={
                <Switch
                  checked={settings.showBranding}
                  onChange={(next) => update('showBranding', next)}
                  label="Toggle Powered by velotexa branding"
                />
              }
            />
          </section>
        </div>

        {/* Right: Sticky Live Interactive Widget Preview Studio */}
        <aside className="xl:col-span-5 xl:sticky xl:top-2 self-start">
          <WidgetLivePreview
            settings={deferredSettings}
            onResumeWidget={handleResumeWidget}
          />
        </aside>
      </div>
    </div>
  );
}

export default memo(WidgetSettingsTabComponent);
