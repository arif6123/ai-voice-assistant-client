export type ChannelMode = 'hybrid' | 'chat_only' | 'voice_only';
export type WidgetThemeMode = 'auto' | 'light' | 'dark';
export type WidgetPosition = 'bottom-right' | 'bottom-left';
export type LauncherStyle = 'icon' | 'pill';
export type LauncherIconType = 'mic' | 'chat' | 'bot';
export type AvatarMode = 'bot' | 'initials' | 'logo';

export interface WidgetSettingsDraft {
  isActive: boolean;
  channelMode: ChannelMode;
  defaultView: 'chat' | 'voice';
  maxVoiceDurationMinutes: 3 | 5 | 10 | 15;
  bookingEnabled: boolean;
  primaryColor: string;
  themeMode: WidgetThemeMode;
  position: WidgetPosition;
  launcherStyle: LauncherStyle;
  launcherIcon: LauncherIconType;
  launcherLabel: string;
  avatarMode: AvatarMode;
  avatarLogoUrl: string;
  displayName: string;
  statusText: string;
  welcomeMessage: string;
  quickReplies: string[];
  inputPlaceholder: string;
  showNudge: boolean;
  nudgeText: string;
  nudgeDelaySeconds: 3 | 5 | 10;
  showBranding: boolean;
}

export interface BrandColorPreset {
  name: string;
  hex: string;
  ink: '#FFFFFF' | '#111827';
}

export interface ContrastInfo {
  ink: '#FFFFFF' | '#111827';
  ratio: number;
  label: string;
}

export interface AccentTokens {
  accent: string;
  accentHover: string;
  accentInk: '#FFFFFF' | '#111827';
  accentSoft: string;
  accentBorder: string;
  headerBtnBg: string;
  contrast: ContrastInfo;
}

const HEX3_RE = /^[0-9a-fA-F]{3}$/;
const HEX6_RE = /^[0-9a-fA-F]{6}$/;
const DEFAULT_ACCENT = '#F97316';

export function normalizeHexColor(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, '');
  if (HEX3_RE.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  if (HEX6_RE.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

function parseRgb(normalizedHex: string): { r: number; g: number; b: number } {
  return {
    r: parseInt(normalizedHex.slice(1, 3), 16),
    g: parseInt(normalizedHex.slice(3, 5), 16),
    b: parseInt(normalizedHex.slice(5, 7), 16),
  };
}

function channelToLinear(value: number): number {
  const srgb = value / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

function relativeLuminance(r: number, g: number, b: number): number {
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

function contrastFromRgb(r: number, g: number, b: number): ContrastInfo {
  const lum = relativeLuminance(r, g, b);
  const whiteRatio = 1.05 / (lum + 0.05);
  const darkLum = relativeLuminance(17, 24, 39);
  const darkRatio = (Math.max(lum, darkLum) + 0.05) / (Math.min(lum, darkLum) + 0.05);

  const ink: '#FFFFFF' | '#111827' = darkRatio > whiteRatio ? '#111827' : '#FFFFFF';
  const ratio = Number(Math.max(whiteRatio, darkRatio).toFixed(1));
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Low';
  const textLabel = ink === '#FFFFFF' ? 'White text' : 'Dark text';

  return {
    ink,
    ratio,
    label: `${textLabel} · ${grade}`,
  };
}

export function getContrastInk(hex: string): ContrastInfo {
  const safeHex = normalizeHexColor(hex) ?? DEFAULT_ACCENT;
  const { r, g, b } = parseRgb(safeHex);
  return contrastFromRgb(r, g, b);
}

export function resolveAccentTokens(rawHex: string, isDark: boolean): AccentTokens {
  const accent = normalizeHexColor(rawHex) ?? DEFAULT_ACCENT;
  const { r, g, b } = parseRgb(accent);
  const contrast = contrastFromRgb(r, g, b);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n * 0.88)));
  const toHex = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();

  return {
    accent,
    accentHover: `#${toHex(clamp(r))}${toHex(clamp(g))}${toHex(clamp(b))}`,
    accentInk: contrast.ink,
    accentSoft: `rgba(${r}, ${g}, ${b}, ${isDark ? 0.2 : 0.12})`,
    accentBorder: `rgba(${r}, ${g}, ${b}, ${isDark ? 0.48 : 0.35})`,
    headerBtnBg:
      contrast.ink === '#FFFFFF' ? 'rgba(255, 255, 255, 0.18)' : 'rgba(17, 24, 39, 0.10)',
    contrast,
  };
}

const RAW_PRESETS: readonly { name: string; hex: string }[] = [
  { name: 'Velotexa Orange', hex: '#F97316' },
  { name: 'Obsidian', hex: '#111827' },
  { name: 'Cobalt', hex: '#2563EB' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Violet', hex: '#7C3AED' },
  { name: 'Rose', hex: '#E11D48' },
  { name: 'Teal', hex: '#0D9488' },
  { name: 'Amber', hex: '#D97706' },
];

export const BRAND_COLOR_PRESETS: readonly BrandColorPreset[] = RAW_PRESETS.map(
  (preset) => ({
    ...preset,
    ink: getContrastInk(preset.hex).ink,
  }),
);

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'AI';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function areWidgetSettingsEqual(
  a: WidgetSettingsDraft,
  b: WidgetSettingsDraft,
): boolean {
  if (a === b) return true;
  if (a.quickReplies.length !== b.quickReplies.length) return false;

  const samePrimitives =
    a.isActive === b.isActive &&
    a.channelMode === b.channelMode &&
    a.defaultView === b.defaultView &&
    a.maxVoiceDurationMinutes === b.maxVoiceDurationMinutes &&
    a.bookingEnabled === b.bookingEnabled &&
    a.primaryColor === b.primaryColor &&
    a.themeMode === b.themeMode &&
    a.position === b.position &&
    a.launcherStyle === b.launcherStyle &&
    a.launcherIcon === b.launcherIcon &&
    a.launcherLabel === b.launcherLabel &&
    a.avatarMode === b.avatarMode &&
    a.avatarLogoUrl === b.avatarLogoUrl &&
    a.displayName === b.displayName &&
    a.statusText === b.statusText &&
    a.welcomeMessage === b.welcomeMessage &&
    a.inputPlaceholder === b.inputPlaceholder &&
    a.showNudge === b.showNudge &&
    a.nudgeText === b.nudgeText &&
    a.nudgeDelaySeconds === b.nudgeDelaySeconds &&
    a.showBranding === b.showBranding;

  if (!samePrimitives) return false;

  for (let i = 0; i < a.quickReplies.length; i++) {
    if (a.quickReplies[i] !== b.quickReplies[i]) return false;
  }
  return true;
}

export function createDefaultWidgetSettings(
  brandName: string,
  bookingEnabled: boolean,
): WidgetSettingsDraft {
  const safeName = brandName.trim() || 'AI Receptionist';
  return {
    isActive: true,
    channelMode: 'hybrid',
    defaultView: 'chat',
    maxVoiceDurationMinutes: 5,
    bookingEnabled,
    primaryColor: DEFAULT_ACCENT,
    themeMode: 'auto',
    position: 'bottom-right',
    launcherStyle: 'icon',
    launcherIcon: 'mic',
    launcherLabel: 'Ask us',
    avatarMode: 'bot',
    avatarLogoUrl: '',
    displayName: safeName,
    statusText: 'Online Now',
    welcomeMessage: `Hi! Welcome to ${safeName}. How can I help you today?`,
    quickReplies: ['Our Services', 'Pricing', 'Book a Meeting'],
    inputPlaceholder: `Reply to ${safeName}...`,
    showNudge: true,
    nudgeText: 'Need help? Ask me anything',
    nudgeDelaySeconds: 5,
    showBranding: true,
  };
}
