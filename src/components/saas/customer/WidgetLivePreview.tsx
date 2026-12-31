'use client';

import { memo, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Calendar,
  MessageCircle,
  Mic,
  MicOff,
  Moon,
  Paperclip,
  Phone,
  Send,
  Smile,
  Sun,
  X,
} from 'lucide-react';
import '@/app/widget.css';
import { cn } from '@/lib/cn';
import {
  getInitials,
  resolveAccentTokens,
  type WidgetSettingsDraft,
} from '@/components/saas/customer/widget-settings-types';

interface WidgetLivePreviewProps {
  settings: WidgetSettingsDraft;
  onResumeWidget: () => void;
}

interface SimulatedMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
}

const LIGHT_PALETTE = {
  widgetBg: '#FFFFFF',
  bodyBg: '#F9FAFB',
  surface: '#FFFFFF',
  botBubble: '#F3F4F6',
  botText: '#111827',
  border: '#E5E7EB',
  textMain: '#111827',
  textMuted: '#6B7280',
  inputBg: '#F3F4F6',
} as const;

const DARK_PALETTE = {
  widgetBg: '#111827',
  bodyBg: '#0B1120',
  surface: '#1F2937',
  botBubble: '#1F2937',
  botText: '#F9FAFB',
  border: '#374151',
  textMain: '#F9FAFB',
  textMuted: '#9CA3AF',
  inputBg: '#1F2937',
} as const;

const LIGHT_STAGE_BG = {
  backgroundColor: '#F8FAFC',
  backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
  backgroundSize: '18px 18px',
} as const;

const DARK_STAGE_BG = {
  backgroundColor: '#09090B',
  backgroundImage: 'radial-gradient(#27272A 1px, transparent 1px)',
  backgroundSize: '18px 18px',
} as const;

function buildSimulatedReply(userText: string, settings: WidgetSettingsDraft): string {
  const lower = userText.toLowerCase();
  if (lower.includes('book') || lower.includes('meeting') || lower.includes('schedule')) {
    return settings.bookingEnabled
      ? `Sure — I can open our booking card right here so you can pick an available slot with ${settings.displayName || 'our team'}.`
      : 'Meeting booking is currently paused. Leave your contact details and our team will follow up.';
  }
  if (lower.includes('pric')) {
    return `Here is a quick preview reply from ${settings.displayName || 'your assistant'}. Live answers will pull directly from your Knowledge Base.`;
  }
  return `Thanks for asking! In production, ${settings.displayName || 'your assistant'} answers "${userText}" using your configured services, FAQs, and rules.`;
}

function isSafeImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
}

function WidgetLivePreviewComponent({
  settings,
  onResumeWidget,
}: WidgetLivePreviewProps) {
  const [hostBackdrop, setHostBackdrop] = useState<'light' | 'dark'>('light');
  const [previewView, setPreviewView] = useState<'chat' | 'voice' | 'closed'>('chat');
  const [simulatedMessages, setSimulatedMessages] = useState<SimulatedMessage[]>([]);
  const [draftInput, setDraftInput] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
  const nextIdRef = useRef(1);
  const chatBodyRef = useRef<HTMLDivElement | null>(null);

  const effectiveWidgetTheme: 'light' | 'dark' =
    settings.themeMode === 'auto' ? hostBackdrop : settings.themeMode;
  const isWidgetDark = effectiveWidgetTheme === 'dark';
  const isHostDark = hostBackdrop === 'dark';

  const effectiveView: 'chat' | 'voice' | 'closed' =
    previewView === 'closed'
      ? 'closed'
      : settings.channelMode === 'chat_only'
        ? 'chat'
        : settings.channelMode === 'voice_only'
          ? 'voice'
          : previewView;

  const {
    accent,
    accentHover,
    accentInk,
    accentSoft,
    accentBorder,
    headerBtnBg,
  } = useMemo(
    () => resolveAccentTokens(settings.primaryColor, isWidgetDark),
    [settings.primaryColor, isWidgetDark],
  );

  const palette = isWidgetDark ? DARK_PALETTE : LIGHT_PALETTE;
  const stageBgStyle = isHostDark ? DARK_STAGE_BG : LIGHT_STAGE_BG;

  const displayName = settings.displayName.trim() || 'AI Receptionist';
  const statusText = settings.statusText.trim() || 'Online Now';
  const welcomeMessage =
    settings.welcomeMessage.trim() ||
    `Hi! Welcome to ${displayName}. How can I help you today?`;
  const inputPlaceholder =
    settings.inputPlaceholder.trim() || `Reply to ${displayName}...`;
  const visibleQuickReplies = useMemo(
    () => settings.quickReplies.filter((q) => q.trim().length > 0),
    [settings.quickReplies],
  );
  const logoSrc = settings.avatarLogoUrl.trim();
  const showLogo =
    settings.avatarMode === 'logo' &&
    isSafeImageUrl(logoSrc) &&
    failedLogoUrl !== logoSrc;
  const initials = getInitials(displayName);
  const maxCapLabel = `${String(settings.maxVoiceDurationMinutes).padStart(2, '0')}:00`;
  const isLeft = settings.position === 'bottom-left';
  const LauncherIcon =
    settings.launcherIcon === 'chat'
      ? MessageCircle
      : settings.launcherIcon === 'bot'
        ? Bot
        : Mic;

  const appendSimulatedTurn = (rawText: string) => {
    const cleaned = rawText.trim();
    if (!cleaned) return;
    const userId = `sim_u_${nextIdRef.current++}`;
    const botId = `sim_b_${nextIdRef.current++}`;
    setSimulatedMessages((prev) => [
      ...prev,
      { id: userId, role: 'user', text: cleaned },
      { id: botId, role: 'bot', text: buildSimulatedReply(cleaned, settings) },
    ]);
    requestAnimationFrame(() => {
      chatBodyRef.current?.scrollTo({
        top: chatBodyRef.current.scrollHeight,
        behavior: 'smooth',
      });
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftInput.trim()) return;
    appendSimulatedTurn(draftInput);
    setDraftInput('');
  };

  const handleToggleLauncher = () => {
    if (effectiveView !== 'closed') {
      setPreviewView('closed');
      return;
    }
    setNudgeDismissed(false);
    if (settings.channelMode === 'chat_only') {
      setPreviewView('chat');
    } else if (settings.channelMode === 'voice_only') {
      setPreviewView('voice');
    } else {
      setPreviewView(settings.defaultView);
    }
  };

  const handleHeaderPhoneClick = () => {
    if (settings.channelMode === 'chat_only') return;
    if (effectiveView === 'voice' && settings.channelMode === 'hybrid') {
      setPreviewView('chat');
      return;
    }
    setPreviewView('voice');
  };

  const handleEndVoiceClick = () => {
    setIsMuted(false);
    if (settings.channelMode === 'hybrid') {
      setPreviewView('chat');
    } else {
      setPreviewView('closed');
    }
  };

  const renderAvatar = (size: 'header' | 'mini') => {
    if (size === 'header') {
      return (
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 overflow-hidden font-semibold text-[13px]"
          style={{
            backgroundColor: accentInk,
            color: accent,
          }}
        >
          {showLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoSrc}
              alt={`${displayName} logo`}
              className="w-full h-full object-cover"
              onError={() => setFailedLogoUrl(logoSrc)}
            />
          ) : settings.avatarMode === 'initials' ? (
            <span>{initials}</span>
          ) : (
            <Bot className="w-[21px] h-[21px]" aria-hidden="true" />
          )}
        </div>
      );
    }

    return (
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 overflow-hidden text-[10px] font-semibold"
        style={{
          backgroundColor: accent,
          color: accentInk,
        }}
      >
        {showLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoSrc}
            alt=""
            className="w-full h-full object-cover"
            onError={() => setFailedLogoUrl(logoSrc)}
          />
        ) : settings.avatarMode === 'initials' ? (
          <span>{initials}</span>
        ) : (
          <Bot className="w-[14px] h-[14px]" aria-hidden="true" />
        )}
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] overflow-hidden flex flex-col">
      {/* Studio Top Toolbar */}
      <div className="h-11 px-3.5 border-b border-[var(--glass-border)] bg-[var(--surface-elevated)] flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="inline-flex items-center rounded-lg bg-[var(--pill-bg)] p-0.5 border border-[var(--glass-border)]"
            role="group"
            aria-label="Simulated host website theme"
          >
            <button
              type="button"
              aria-pressed={hostBackdrop === 'light'}
              onClick={() => setHostBackdrop('light')}
              title="Preview on light website"
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                hostBackdrop === 'light'
                  ? 'bg-[var(--dash-nav-active-bg)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              <Sun className="h-3 w-3" aria-hidden="true" />
              <span>Light</span>
            </button>
            <button
              type="button"
              aria-pressed={hostBackdrop === 'dark'}
              onClick={() => setHostBackdrop('dark')}
              title="Preview on dark website"
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                hostBackdrop === 'dark'
                  ? 'bg-[var(--dash-nav-active-bg)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.2)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              <Moon className="h-3 w-3" aria-hidden="true" />
              <span>Dark</span>
            </button>
          </div>

          {settings.themeMode === 'auto' && (
            <span className="hidden 2xl:inline-block text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
              Auto → {hostBackdrop === 'dark' ? 'Dark' : 'Light'}
            </span>
          )}
        </div>

        <div
          className="inline-flex items-center rounded-lg bg-[var(--pill-bg)] p-0.5 border border-[var(--glass-border)]"
          role="group"
          aria-label="Preview view state"
        >
          <button
            type="button"
            aria-pressed={effectiveView === 'chat'}
            disabled={settings.channelMode === 'voice_only'}
            title={
              settings.channelMode === 'voice_only'
                ? 'Chat is disabled in Voice Only mode'
                : 'Preview chat view'
            }
            onClick={() => setPreviewView('chat')}
            className={cn(
              'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
              effectiveView === 'chat'
                ? 'bg-[var(--dash-nav-active-bg)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
            )}
          >
            Chat
          </button>
          <button
            type="button"
            aria-pressed={effectiveView === 'voice'}
            disabled={settings.channelMode === 'chat_only'}
            title={
              settings.channelMode === 'chat_only'
                ? 'Voice is disabled in Chat Only mode'
                : 'Preview voice call view'
            }
            onClick={() => setPreviewView('voice')}
            className={cn(
              'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
              effectiveView === 'voice'
                ? 'bg-[var(--dash-nav-active-bg)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
            )}
          >
            Voice
          </button>
          <button
            type="button"
            aria-pressed={effectiveView === 'closed'}
            onClick={() => {
              setNudgeDismissed(false);
              setPreviewView('closed');
            }}
            title="Preview closed launcher state"
            className={cn(
              'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
              effectiveView === 'closed'
                ? 'bg-[var(--dash-nav-active-bg)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
            )}
          >
            Launcher
          </button>
        </div>
      </div>

      {/* Studio Canvas Stage */}
      <div
        className="relative min-h-[600px] sm:min-h-[626px] p-4 sm:p-5 flex flex-col justify-between transition-colors duration-200"
        style={stageBgStyle}
      >
        {/* Faint Host Browser Chrome Wireframe */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between gap-4 pb-3 select-none pointer-events-none"
        >
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'w-2.5 h-2.5 rounded-full',
                isHostDark ? 'bg-zinc-700' : 'bg-slate-300',
              )}
            />
            <span
              className={cn(
                'w-2.5 h-2.5 rounded-full',
                isHostDark ? 'bg-zinc-700' : 'bg-slate-300',
              )}
            />
            <span
              className={cn(
                'w-2.5 h-2.5 rounded-full',
                isHostDark ? 'bg-zinc-700' : 'bg-slate-300',
              )}
            />
          </div>
          <div
            className={cn(
              'h-5 flex-1 max-w-[200px] rounded-full border text-[10px] font-mono flex items-center justify-center px-3',
              isHostDark
                ? 'border-zinc-800 bg-zinc-900/80 text-zinc-500'
                : 'border-slate-200 bg-white/80 text-slate-400',
            )}
          >
            yourcompany.com
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'h-2 w-8 rounded-full',
                isHostDark ? 'bg-zinc-800' : 'bg-slate-200',
              )}
            />
            <span
              className={cn(
                'h-2 w-6 rounded-full',
                isHostDark ? 'bg-zinc-800' : 'bg-slate-200',
              )}
            />
          </div>
        </div>

        {!settings.isActive ? (
          /* Paused State Overlay */
          <div className="flex-1 flex items-center justify-center px-4">
            <div className="w-full max-w-[290px] rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] p-6 text-center space-y-3 shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
              <div className="mx-auto w-10 h-10 rounded-full bg-[var(--pill-bg)] border border-[var(--glass-border)] flex items-center justify-center text-[var(--text-muted)]">
                <Bot className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                  Widget Paused
                </p>
                <p className="text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                  Hidden from visitors on your website. Turn Widget Live back on to display it.
                </p>
              </div>
              <button
                type="button"
                onClick={onResumeWidget}
                className="inline-flex items-center justify-center rounded-lg border border-[var(--glass-border)] bg-[var(--surface-elevated)] hover:bg-[var(--pill-bg)] px-3.5 py-2 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Resume Preview
              </button>
            </div>
          </div>
        ) : (
          /* Live Floating Widget + Launcher Container */
          <div
            className={cn(
              'vx-widget flex-1 flex flex-col justify-end gap-3 min-h-0',
              isLeft ? 'items-start' : 'items-end',
            )}
          >
            {effectiveView !== 'closed' && (
              <div
                className="w-full max-w-[356px] h-[492px] rounded-[20px] overflow-hidden border flex flex-col transition-colors duration-200"
                style={{
                  backgroundColor: palette.widgetBg,
                  borderColor: palette.border,
                  boxShadow: isHostDark
                    ? '0 24px 60px rgba(0, 0, 0, 0.58)'
                    : '0 20px 50px rgba(15, 23, 42, 0.14)',
                }}
              >
                {/* Header */}
                <div
                  className="h-[68px] shrink-0 px-4 flex items-center justify-between gap-2 transition-colors duration-200"
                  style={{
                    backgroundColor: accent,
                    color: accentInk,
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {renderAvatar('header')}
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold leading-[1.2] truncate">
                        {displayName}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11.5px] opacity-90 mt-0.5 leading-none">
                        <span className="w-2 h-2 rounded-full bg-[#4ADE80] shrink-0" />
                        <span className="truncate">{statusText}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {settings.channelMode !== 'chat_only' && (
                      <button
                        type="button"
                        onClick={handleHeaderPhoneClick}
                        title={
                          effectiveView === 'voice' && settings.channelMode === 'hybrid'
                            ? 'Switch to chat'
                            : 'Start voice call'
                        }
                        aria-label="Start voice call"
                        className="w-8 h-8 rounded-full flex items-center justify-center transition-opacity hover:opacity-85 cursor-pointer"
                        style={{
                          backgroundColor: headerBtnBg,
                          color: accentInk,
                        }}
                      >
                        <Phone className="w-[15px] h-[15px]" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setPreviewView('closed')}
                      title="Close widget"
                      aria-label="Close widget"
                      className="w-8 h-8 rounded-full flex items-center justify-center transition-opacity hover:opacity-85 cursor-pointer"
                      style={{
                        backgroundColor: headerBtnBg,
                        color: accentInk,
                      }}
                    >
                      <X className="w-[16px] h-[16px]" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {effectiveView === 'chat' ? (
                  <>
                    {/* Chat Body */}
                    <div
                      ref={chatBodyRef}
                      className="vx-chat-body flex-1 min-h-0 px-3.5 py-4 overflow-y-auto flex flex-col gap-3 transition-colors duration-200"
                      style={{ backgroundColor: palette.bodyBg }}
                    >
                      <div className="flex flex-col items-start gap-1.5">
                        <span
                          className="text-[11px] font-semibold ml-9"
                          style={{ color: palette.textMuted }}
                        >
                          {displayName}
                        </span>
                        <div className="flex items-end gap-2 max-w-[90%]">
                          {renderAvatar('mini')}
                          <div
                            className="px-3 py-2.5 rounded-[15px] rounded-bl-[4px] text-[13.5px] leading-[1.45] whitespace-pre-wrap break-words"
                            style={{
                              backgroundColor: palette.botBubble,
                              color: palette.botText,
                            }}
                          >
                            {welcomeMessage}
                          </div>
                        </div>

                        {visibleQuickReplies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 ml-9 pt-0.5">
                            {visibleQuickReplies.map((pill, idx) => (
                              <button
                                key={`${pill}-${idx}`}
                                type="button"
                                onClick={() => appendSimulatedTurn(pill)}
                                className="px-3 py-1.5 rounded-full text-[12px] font-semibold transition-opacity hover:opacity-85 cursor-pointer"
                                style={{
                                  border: `1.5px solid ${accent}`,
                                  backgroundColor: palette.surface,
                                  color: accent,
                                }}
                              >
                                {pill}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {simulatedMessages.map((msg) =>
                        msg.role === 'user' ? (
                          <div key={msg.id} className="flex justify-end">
                            <div
                              className="max-w-[85%] px-3 py-2 rounded-[15px] rounded-br-[4px] text-[13.5px] leading-[1.45] break-words"
                              style={{
                                backgroundColor: accent,
                                color: accentInk,
                              }}
                            >
                              {msg.text}
                            </div>
                          </div>
                        ) : (
                          <div key={msg.id} className="flex items-end gap-2 max-w-[90%]">
                            {renderAvatar('mini')}
                            <div
                              className="px-3 py-2 rounded-[15px] rounded-bl-[4px] text-[13.5px] leading-[1.45] break-words"
                              style={{
                                backgroundColor: palette.botBubble,
                                color: palette.botText,
                              }}
                            >
                              {msg.text}
                            </div>
                          </div>
                        ),
                      )}

                      {simulatedMessages.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSimulatedMessages([])}
                          className="self-center text-[11px] font-medium hover:underline cursor-pointer pt-1"
                          style={{ color: palette.textMuted }}
                        >
                          Clear preview chat
                        </button>
                      )}
                    </div>

                    {/* Composer Footer */}
                    <div
                      className="shrink-0 px-3 pt-2.5 pb-2 border-t transition-colors duration-200"
                      style={{
                        backgroundColor: palette.widgetBg,
                        borderColor: palette.border,
                      }}
                    >
                      <form
                        onSubmit={handleSubmit}
                        className="flex items-center gap-1 rounded-full py-1 pl-3 pr-1"
                        style={{ backgroundColor: palette.inputBg }}
                      >
                        <input
                          type="text"
                          data-search-input
                          value={draftInput}
                          onChange={(e) => setDraftInput(e.target.value)}
                          placeholder={inputPlaceholder}
                          className="flex-1 min-w-0 border-0 bg-transparent text-[13px] outline-none"
                          style={{ color: palette.textMain }}
                        />
                        <button
                          type="button"
                          disabled
                          title="Emoji picker coming soon"
                          className="w-6 h-6 rounded-full flex items-center justify-center opacity-40 cursor-not-allowed shrink-0"
                          style={{ color: palette.textMuted }}
                        >
                          <Smile className="w-[15px] h-[15px]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled
                          title="File attachments coming soon"
                          className="w-6 h-6 rounded-full flex items-center justify-center opacity-40 cursor-not-allowed shrink-0"
                          style={{ color: palette.textMuted }}
                        >
                          <Paperclip className="w-[15px] h-[15px]" aria-hidden="true" />
                        </button>
                        <button
                          type="submit"
                          aria-label="Send preview message"
                          className="w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0"
                          style={{
                            backgroundColor: draftInput.trim() ? accentHover : accent,
                            color: accentInk,
                          }}
                        >
                          <Send className="w-[14px] h-[14px]" aria-hidden="true" />
                        </button>
                      </form>

                      {settings.showBranding && (
                        <p
                          className="text-center text-[10.5px] mt-1.5"
                          style={{ color: palette.textMuted }}
                        >
                          Powered by{' '}
                          <strong style={{ color: accent }} className="font-bold">
                            velotexa
                          </strong>
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  /* Voice Call View */
                  <div
                    className="flex-1 flex flex-col justify-between transition-colors duration-200"
                    style={{ backgroundColor: palette.widgetBg }}
                  >
                    <div className="flex-1 flex flex-col items-center justify-center gap-4 px-5">
                      <div
                        className="w-[104px] h-[104px] rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: accentSoft,
                          border: isMuted ? `1px solid ${accentBorder}` : 'none',
                        }}
                      >
                        <div
                          className="w-[70px] h-[70px] rounded-full flex items-center justify-center"
                          style={{
                            backgroundColor: accent,
                            color: accentInk,
                          }}
                        >
                          <Mic className="w-7 h-7" aria-hidden="true" />
                        </div>
                      </div>

                      <div className="text-center space-y-0.5">
                        <p
                          className="text-[15.5px] font-semibold"
                          style={{ color: palette.textMain }}
                        >
                          {isMuted ? 'Muted' : 'Listening...'}
                        </p>
                        <p
                          className="text-[12px] font-mono tabular-nums"
                          style={{ color: palette.textMuted }}
                        >
                          00:14 / {maxCapLabel}
                        </p>
                      </div>

                      <div
                        className={cn(
                          'vx-waveform flex items-center gap-[5px] h-7',
                          !isMuted && 'vx-waveform--active',
                        )}
                        aria-hidden="true"
                      >
                        <span style={{ backgroundColor: accent }} />
                        <span style={{ backgroundColor: accent }} />
                        <span style={{ backgroundColor: accent }} />
                        <span style={{ backgroundColor: accent }} />
                        <span style={{ backgroundColor: accent }} />
                      </div>

                      {settings.bookingEnabled && (
                        <div
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium"
                          style={{
                            border: `1px solid ${accentBorder}`,
                            backgroundColor: accentSoft,
                            color: isWidgetDark ? '#F9FAFB' : '#111827',
                          }}
                        >
                          <Calendar
                            className="w-3 h-3 shrink-0"
                            style={{ color: accent }}
                            aria-hidden="true"
                          />
                          <span>Book a meeting available</span>
                        </div>
                      )}

                      <div className="flex items-center gap-3.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsMuted((prev) => !prev)}
                          title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                          aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                          className="w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer transition-colors"
                          style={{
                            borderColor: isMuted ? accent : palette.border,
                            backgroundColor: isMuted ? accentSoft : palette.surface,
                            color: isMuted ? accent : palette.textMain,
                          }}
                        >
                          {isMuted ? (
                            <MicOff className="w-[18px] h-[18px]" aria-hidden="true" />
                          ) : (
                            <Mic className="w-[18px] h-[18px]" aria-hidden="true" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleEndVoiceClick}
                          title="End call"
                          aria-label="End voice call"
                          className="w-11 h-11 rounded-full bg-[#EF4444] hover:bg-red-600 text-white flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <X className="w-[18px] h-[18px]" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {settings.showBranding && (
                      <div className="pb-2.5 pt-1">
                        <p
                          className="text-center text-[10.5px]"
                          style={{ color: palette.textMuted }}
                        >
                          Powered by{' '}
                          <strong style={{ color: accent }} className="font-bold">
                            velotexa
                          </strong>
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Floating Launcher Row + Optional Nudge */}
            <div
              className={cn(
                'flex items-center gap-2.5',
                isLeft ? 'flex-row-reverse' : 'flex-row',
              )}
            >
              {effectiveView === 'closed' &&
                settings.showNudge &&
                !nudgeDismissed &&
                settings.nudgeText.trim() && (
                  <div
                    className="max-w-[230px] rounded-xl border px-3 py-2 flex items-center gap-2 shadow-[0_8px_24px_rgba(0,0,0,0.1)]"
                    style={{
                      backgroundColor: palette.widgetBg,
                      borderColor: palette.border,
                      color: palette.textMain,
                    }}
                  >
                    <span className="text-[12.5px] font-medium leading-snug truncate">
                      {settings.nudgeText}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNudgeDismissed(true)}
                      aria-label="Dismiss greeting nudge"
                      className="shrink-0 opacity-60 hover:opacity-100 cursor-pointer"
                      style={{ color: palette.textMuted }}
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

              <button
                type="button"
                onClick={handleToggleLauncher}
                aria-label={
                  effectiveView === 'closed'
                    ? 'Open preview widget'
                    : 'Minimize preview widget'
                }
                className={cn(
                  'inline-flex items-center justify-center gap-2 font-semibold transition-transform active:scale-95 cursor-pointer shrink-0 shadow-[0_10px_28px_rgba(0,0,0,0.18)]',
                  effectiveView === 'closed' && settings.launcherStyle === 'pill'
                    ? 'h-12 px-4 rounded-full text-[13.5px]'
                    : 'h-[52px] w-[52px] rounded-full',
                )}
                style={{
                  backgroundColor: accent,
                  color: accentInk,
                }}
              >
                {effectiveView !== 'closed' ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <>
                    <LauncherIcon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    {settings.launcherStyle === 'pill' && (
                      <span className="max-w-[140px] truncate">
                        {settings.launcherLabel.trim() || 'Ask us'}
                      </span>
                    )}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(WidgetLivePreviewComponent);
