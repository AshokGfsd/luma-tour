import type { GlowPresetName, ThemePresetName, TourTheme } from './types';

export const GLOW_PRESETS: Record<GlowPresetName, [string, string, string, string]> = {
  spectral: ['#4f6ef7', '#e04f4f', '#eab308', '#22c55e'],
  oceanic: ['#38bdf8', '#6366f1', '#2dd4bf', '#0ea5e9'],
  ember: ['#f97316', '#ef4444', '#facc15', '#ec4899'],
  monochrome: ['#94a3b8', '#64748b', '#cbd5e1', '#475569'],
  solaris: ['#f59e0b', '#fb7185', '#fde047', '#fb923c'],
  none: ['transparent', 'transparent', 'transparent', 'transparent'],
};

const BASE_DARK_THEME: TourTheme = {
  name: 'Spectral',
  mode: 'dark',
  surfaceBg: '#1e1f22',
  surfaceBorder: 'rgba(255, 255, 255, 0.11)',
  titleColor: '#f5f6f8',
  textColor: '#d0d3da',
  mutedColor: 'rgba(255, 255, 255, 0.34)',
  accentColor: '#f5f6f8',
  buttonBg: '#32343a',
  buttonHoverBg: '#3e4149',
  buttonText: '#f5f6f8',
  secondaryButtonBg: 'transparent',
  secondaryButtonText: '#a5aab6',
  radius: 16,
  popoverWidth: 332,
  fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  shadow: '0 22px 56px rgba(0, 0, 0, 0.56), 0 2px 10px rgba(0, 0, 0, 0.32)',
  backdropColor: '#09090b',
  backdropOpacity: 0.58,
  backdropBlur: 0,
  ringColor: '#9b9df9',
  ringWidth: 2,
  ringOuterColor: 'rgba(139, 142, 248, 0.42)',
  ringGlow: true,
  ringPulse: false,
  ringPadding: 4,
  ringRadius: 10,
  glowEnabled: true,
  glowPreset: 'spectral',
  glowColors: [...GLOW_PRESETS.spectral] as [string, string, string, string],
  glowIntensity: 0.36,
  glowBlur: 28,
  glowHeight: 84,
  arrowEnabled: true,
  arrowSize: 10,
};

export const THEME_PRESETS: Record<ThemePresetName, TourTheme> = {
  spectral: {
    ...BASE_DARK_THEME,
    name: 'Spectral',
  },
  oceanic: {
    ...BASE_DARK_THEME,
    name: 'Oceanic',
    surfaceBg: '#161b24',
    surfaceBorder: 'rgba(125, 211, 252, 0.16)',
    buttonBg: '#253142',
    buttonHoverBg: '#2f3f55',
    ringColor: '#67e8f9',
    ringOuterColor: 'rgba(56, 189, 248, 0.38)',
    glowPreset: 'oceanic',
    glowColors: [...GLOW_PRESETS.oceanic] as [string, string, string, string],
    glowIntensity: 0.34,
  },
  ember: {
    ...BASE_DARK_THEME,
    name: 'Ember',
    surfaceBg: '#211919',
    surfaceBorder: 'rgba(251, 146, 60, 0.18)',
    buttonBg: '#3a2926',
    buttonHoverBg: '#49332f',
    ringColor: '#fb923c',
    ringOuterColor: 'rgba(249, 115, 22, 0.36)',
    glowPreset: 'ember',
    glowColors: [...GLOW_PRESETS.ember] as [string, string, string, string],
    glowIntensity: 0.34,
  },
  monochrome: {
    ...BASE_DARK_THEME,
    name: 'Monochrome',
    surfaceBg: '#18181b',
    surfaceBorder: 'rgba(255, 255, 255, 0.14)',
    buttonBg: '#f4f4f5',
    buttonHoverBg: '#e4e4e7',
    buttonText: '#111214',
    ringColor: '#e4e4e7',
    ringOuterColor: 'rgba(255, 255, 255, 0.25)',
    glowEnabled: false,
    glowPreset: 'monochrome',
    glowColors: [...GLOW_PRESETS.monochrome] as [string, string, string, string],
    glowIntensity: 0.18,
  },
  solaris: {
    ...BASE_DARK_THEME,
    name: 'Solaris',
    surfaceBg: '#1d1a16',
    surfaceBorder: 'rgba(250, 204, 21, 0.18)',
    buttonBg: '#383024',
    buttonHoverBg: '#473c2d',
    ringColor: '#fcd34d',
    ringOuterColor: 'rgba(245, 158, 11, 0.36)',
    glowPreset: 'solaris',
    glowColors: [...GLOW_PRESETS.solaris] as [string, string, string, string],
    glowIntensity: 0.34,
  },
  porcelain: {
    ...BASE_DARK_THEME,
    name: 'Porcelain',
    mode: 'light',
    surfaceBg: '#ffffff',
    surfaceBorder: 'rgba(15, 23, 42, 0.1)',
    titleColor: '#0f172a',
    textColor: '#475569',
    mutedColor: 'rgba(15, 23, 42, 0.22)',
    accentColor: '#0f172a',
    buttonBg: '#0f172a',
    buttonHoverBg: '#1e293b',
    buttonText: '#ffffff',
    secondaryButtonBg: 'transparent',
    secondaryButtonText: '#64748b',
    backdropColor: '#0f172a',
    backdropOpacity: 0.42,
    ringColor: '#6366f1',
    ringOuterColor: 'rgba(99, 102, 241, 0.32)',
    shadow: '0 22px 54px rgba(15, 23, 42, 0.18), 0 4px 14px rgba(15, 23, 42, 0.08)',
    glowPreset: 'spectral',
    glowColors: ['#818cf8', '#f87171', '#facc15', '#34d399'],
    glowIntensity: 0.22,
    glowBlur: 32,
  },
};

export function resolveTheme(theme?: ThemePresetName | Partial<TourTheme>): TourTheme {
  if (!theme) {
    return { ...THEME_PRESETS.spectral, glowColors: [...THEME_PRESETS.spectral.glowColors] };
  }
  if (typeof theme === 'string') {
    const preset = THEME_PRESETS[theme] ?? THEME_PRESETS.spectral;
    return { ...preset, glowColors: [...preset.glowColors] };
  }
  const base = THEME_PRESETS.spectral;
  const glowColors = theme.glowColors
    ? ([...theme.glowColors] as [string, string, string, string])
    : theme.glowPreset && GLOW_PRESETS[theme.glowPreset]
      ? ([...GLOW_PRESETS[theme.glowPreset]] as [string, string, string, string])
      : ([...base.glowColors] as [string, string, string, string]);
  return {
    ...base,
    ...theme,
    glowColors,
  };
}

export function themeToCssVars(theme: TourTheme): Record<string, string> {
  return {
    '--lt-bg': theme.surfaceBg,
    '--lt-border': theme.surfaceBorder,
    '--lt-title': theme.titleColor,
    '--lt-text': theme.textColor,
    '--lt-muted': theme.mutedColor,
    '--lt-accent': theme.accentColor,
    '--lt-btn-bg': theme.buttonBg,
    '--lt-btn-hover': theme.buttonHoverBg,
    '--lt-btn-text': theme.buttonText,
    '--lt-sec-btn-bg': theme.secondaryButtonBg,
    '--lt-sec-btn-text': theme.secondaryButtonText,
    '--lt-radius': `${theme.radius}px`,
    '--lt-width': `${theme.popoverWidth}px`,
    '--lt-font': theme.fontFamily,
    '--lt-shadow': theme.shadow,
    '--lt-backdrop-color': theme.backdropColor,
    '--lt-backdrop-opacity': String(theme.backdropOpacity),
    '--lt-backdrop-blur': `${theme.backdropBlur}px`,
    '--lt-ring-color': theme.ringColor,
    '--lt-ring-width': `${theme.ringWidth}px`,
    '--lt-ring-outer': theme.ringOuterColor,
    '--lt-glow-1': theme.glowColors[0],
    '--lt-glow-2': theme.glowColors[1],
    '--lt-glow-3': theme.glowColors[2],
    '--lt-glow-4': theme.glowColors[3],
    '--lt-glow-opacity': String(theme.glowEnabled ? theme.glowIntensity : 0),
    '--lt-glow-blur': `${theme.glowBlur}px`,
    '--lt-glow-height': `${theme.glowHeight}px`,
    '--lt-arrow-size': `${theme.arrowSize}px`,
  };
}

export function formatCssVarsBlock(theme: TourTheme): string {
  const vars = themeToCssVars(theme);
  const lines = Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`);
  return `:root {\n${lines.join('\n')}\n}`;
}
