import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  formatCssVarsBlock,
  generateJsonConfig,
  generateReactSnippet,
  generateVanillaSnippet,
  GLOW_PRESETS,
  THEME_PRESETS,
} from '../../packages/luma-tour/src/index';
import type {
  GlowPresetName,
  OverlayClickBehavior,
  Placement,
  ProgressStyle,
  ThemePresetName,
  TourTheme,
} from '../../packages/luma-tour/src/index';
import { DEMO_TOUR_STEPS } from '../data/studioData';

export interface TourBehaviorConfig {
  id: string;
  progressStyle: ProgressStyle;
  defaultPlacement: Placement;
  offset: number;
  showTitle: boolean;
  showClose: boolean;
  showBack: boolean;
  showSkip: boolean;
  showNext: boolean;
  showProgress: boolean;
  keyboard: boolean;
  overlayClickBehavior: OverlayClickBehavior;
  loop: boolean;
  smoothScroll: boolean;
  allowInteraction: boolean;
  requireTargetClick: boolean;
  rememberCompletion: boolean;
  labels: { next: string; back: string; skip: string; done: string };
}

type TabKey = 'style' | 'glow' | 'layout' | 'behavior' | 'code';

interface CustomizerPanelProps {
  theme: TourTheme;
  activePreset: ThemePresetName | 'custom';
  behavior: TourBehaviorConfig;
  eventLog: Array<{ id: number; time: string; message: string }>;
  onSelectPreset: (preset: ThemePresetName) => void;
  onUpdateTheme: (partial: Partial<TourTheme>) => void;
  onUpdateBehavior: (partial: Partial<TourBehaviorConfig>) => void;
  onResetDefaults: () => void;
  onClearLog: () => void;
}

const PLACEMENTS: Placement[] = [
  'auto',
  'top',
  'bottom',
  'bottom-start',
  'bottom-end',
  'left',
  'right',
  'center',
];

const GLOW_KEYS: GlowPresetName[] = [
  'spectral',
  'oceanic',
  'ember',
  'solaris',
  'monochrome',
  'none',
];

function SwitchRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-xs text-[#d1d5db]">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b8ef8] ${
          checked ? 'bg-[#8b8ef8]' : 'bg-white/[0.14]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </label>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1.5 py-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#c5cad3]">{label}</span>
        <span className="font-mono tabular-nums text-[#8e95a2]">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-[#8b8ef8]"
      />
    </div>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#1e1f22';
  return (
    <label className="flex items-center justify-between gap-2 py-1 text-xs text-[#c5cad3]">
      <span>{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] uppercase tabular-nums text-[#8e95a2]">
          {value.slice(0, 7)}
        </span>
        <input
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="h-6 w-7 cursor-pointer rounded border border-white/15 bg-transparent p-0"
        />
      </div>
    </label>
  );
}

export function CustomizerPanel({
  theme,
  activePreset,
  behavior,
  eventLog,
  onSelectPreset,
  onUpdateTheme,
  onUpdateBehavior,
  onResetDefaults,
  onClearLog,
}: CustomizerPanelProps) {
  const [tab, setTab] = useState<TabKey>('style');
  const [codeFormat, setCodeFormat] = useState<'vanilla' | 'react' | 'css' | 'json'>('vanilla');
  const [copied, setCopied] = useState(false);

  const snippetConfig = {
    theme,
    options: {
      id: behavior.id,
      progressStyle: behavior.progressStyle,
      showClose: behavior.showClose,
      showBack: behavior.showBack,
      showSkip: behavior.showSkip,
      showTitle: behavior.showTitle,
      showNext: behavior.showNext,
      showProgress: behavior.showProgress,
      defaultPlacement: behavior.defaultPlacement,
      offset: behavior.offset,
      keyboard: behavior.keyboard,
      overlayClickBehavior: behavior.overlayClickBehavior,
      loop: behavior.loop,
      smoothScroll: behavior.smoothScroll,
      allowInteraction: behavior.allowInteraction || behavior.requireTargetClick,
      rememberCompletion: behavior.rememberCompletion,
      labels: behavior.labels,
    },
    steps: DEMO_TOUR_STEPS.map(({ id, target, title, description }) => ({
      id,
      target,
      title,
      description,
      ...(behavior.requireTargetClick ? { requireTargetClick: true } : {}),
    })),
  };

  const generatedCode =
    codeFormat === 'vanilla'
      ? generateVanillaSnippet(snippetConfig)
      : codeFormat === 'react'
        ? generateReactSnippet(snippetConfig)
        : codeFormat === 'css'
          ? formatCssVarsBlock(theme)
          : generateJsonConfig(snippetConfig);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked in restricted frame
    }
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'style', label: 'Style' },
    { key: 'glow', label: 'Glow' },
    { key: 'layout', label: 'Layout' },
    { key: 'behavior', label: 'Behavior' },
    { key: 'code', label: 'Code' },
  ];

  return (
    <aside className="flex flex-col rounded-2xl border border-white/[0.09] bg-[#18191d]">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
        <h2 className="text-sm font-semibold text-white">Customize Tour</h2>
        <button
          type="button"
          onClick={onResetDefaults}
          title="Reset customization defaults"
          className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-xs text-[#9ca3af] transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Segmented Tabs */}
      <div className="grid grid-cols-5 border-b border-white/[0.08] bg-[#15161a] p-1">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`cursor-pointer whitespace-nowrap rounded-lg py-1.5 text-xs font-medium transition-colors ${
              tab === item.key
                ? 'bg-[#26282f] text-white'
                : 'text-[#8e95a2] hover:text-[#d1d5db]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="max-h-[600px] overflow-y-auto p-4">
        {tab === 'style' && (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#9ca3af]">Theme Preset</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(THEME_PRESETS) as ThemePresetName[]).map((presetKey) => {
                  const preset = THEME_PRESETS[presetKey];
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => onSelectPreset(presetKey)}
                      className={`cursor-pointer whitespace-nowrap rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                        activePreset === presetKey
                          ? 'border-[#8b8ef8] bg-[#8b8ef8]/15 text-white'
                          : 'border-white/[0.08] bg-[#202126] text-[#b4bac4] hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1 border-t border-white/[0.07] pt-4">
              <p className="mb-2 text-xs font-medium text-[#9ca3af]">Surface & Text</p>
              <ColorRow
                label="Card surface"
                value={theme.surfaceBg}
                onChange={(surfaceBg) => onUpdateTheme({ surfaceBg })}
              />
              <ColorRow
                label="Title color"
                value={theme.titleColor}
                onChange={(titleColor) => onUpdateTheme({ titleColor })}
              />
              <ColorRow
                label="Body color"
                value={theme.textColor}
                onChange={(textColor) => onUpdateTheme({ textColor })}
              />
              <ColorRow
                label="Primary button"
                value={theme.buttonBg}
                onChange={(buttonBg) => onUpdateTheme({ buttonBg, buttonHoverBg: buttonBg })}
              />
              <ColorRow
                label="Button text"
                value={theme.buttonText}
                onChange={(buttonText) => onUpdateTheme({ buttonText })}
              />
              <ColorRow
                label="Progress accent"
                value={theme.accentColor}
                onChange={(accentColor) => onUpdateTheme({ accentColor })}
              />
            </div>

            <div className="space-y-2 border-t border-white/[0.07] pt-4">
              <p className="text-xs font-medium text-[#9ca3af]">Spotlight Ring</p>
              <ColorRow
                label="Ring color"
                value={theme.ringColor}
                onChange={(ringColor) =>
                  onUpdateTheme({
                    ringColor,
                    ringOuterColor: `${ringColor}66`,
                  })
                }
              />
              <SliderRow
                label="Ring width"
                value={theme.ringWidth}
                min={1}
                max={4}
                unit="px"
                onChange={(ringWidth) => onUpdateTheme({ ringWidth })}
              />
              <SliderRow
                label="Ring padding"
                value={theme.ringPadding}
                min={0}
                max={16}
                unit="px"
                onChange={(ringPadding) => onUpdateTheme({ ringPadding })}
              />
              <SliderRow
                label="Card radius"
                value={theme.radius}
                min={6}
                max={28}
                unit="px"
                onChange={(radius) => onUpdateTheme({ radius })}
              />
              <SwitchRow
                label="Outer halo glow"
                checked={theme.ringGlow}
                onChange={(ringGlow) => onUpdateTheme({ ringGlow })}
              />
              <SwitchRow
                label="Subtle pulse animation"
                checked={theme.ringPulse}
                onChange={(ringPulse) => onUpdateTheme({ ringPulse })}
              />
            </div>
          </div>
        )}

        {tab === 'glow' && (
          <div className="space-y-5">
            <SwitchRow
              label="Enable ambient bottom glow"
              checked={theme.glowEnabled}
              onChange={(glowEnabled) => onUpdateTheme({ glowEnabled })}
            />

            <div className="space-y-2.5 border-t border-white/[0.07] pt-4">
              <p className="text-xs font-medium text-[#9ca3af]">Glow Spectrum Preset</p>
              <div className="grid grid-cols-3 gap-1.5">
                {GLOW_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      onUpdateTheme({
                        glowPreset: key,
                        glowEnabled: key !== 'none',
                        glowColors: [...GLOW_PRESETS[key]] as [string, string, string, string],
                      })
                    }
                    className={`cursor-pointer whitespace-nowrap rounded-lg border px-2 py-2 text-xs font-medium capitalize transition-colors ${
                      theme.glowPreset === key
                        ? 'border-[#8b8ef8] bg-[#8b8ef8]/15 text-white'
                        : 'border-white/[0.08] bg-[#202126] text-[#b4bac4] hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1 border-t border-white/[0.07] pt-4">
              <p className="mb-2 text-xs font-medium text-[#9ca3af]">Custom 4-Stop Colors</p>
              {[0, 1, 2, 3].map((idx) => (
                <ColorRow
                  key={idx}
                  label={`Orb ${idx + 1}`}
                  value={theme.glowColors[idx]}
                  onChange={(color) => {
                    const next = [...theme.glowColors] as [string, string, string, string];
                    next[idx] = color;
                    onUpdateTheme({ glowColors: next, glowEnabled: true });
                  }}
                />
              ))}
            </div>

            <div className="space-y-2 border-t border-white/[0.07] pt-4">
              <p className="text-xs font-medium text-[#9ca3af]">Glow & Backdrop Tuning</p>
              <SliderRow
                label="Glow intensity"
                value={Math.round(theme.glowIntensity * 100)}
                min={0}
                max={90}
                unit="%"
                onChange={(pct) => onUpdateTheme({ glowIntensity: pct / 100 })}
              />
              <SliderRow
                label="Glow blur"
                value={theme.glowBlur}
                min={8}
                max={54}
                unit="px"
                onChange={(glowBlur) => onUpdateTheme({ glowBlur })}
              />
              <SliderRow
                label="Glow spread height"
                value={theme.glowHeight}
                min={40}
                max={140}
                unit="px"
                onChange={(glowHeight) => onUpdateTheme({ glowHeight })}
              />
              <SliderRow
                label="Backdrop darkness"
                value={Math.round(theme.backdropOpacity * 100)}
                min={0}
                max={90}
                unit="%"
                onChange={(pct) => onUpdateTheme({ backdropOpacity: pct / 100 })}
              />
              <SliderRow
                label="Backdrop blur"
                value={theme.backdropBlur}
                min={0}
                max={12}
                unit="px"
                onChange={(backdropBlur) => onUpdateTheme({ backdropBlur })}
              />
            </div>
          </div>
        )}

        {tab === 'layout' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#9ca3af]">Progress Indicator</p>
              <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#141518] p-1">
                {(['dots', 'bar', 'fraction', 'none'] as ProgressStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => onUpdateBehavior({ progressStyle: style })}
                    className={`cursor-pointer whitespace-nowrap rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                      behavior.progressStyle === style
                        ? 'bg-[#2a2c34] text-white'
                        : 'text-[#8e95a2] hover:text-white'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-white/[0.07] pt-4">
              <label className="block text-xs font-medium text-[#9ca3af]" htmlFor="lt-placement">
                Default Placement
              </label>
              <select
                id="lt-placement"
                value={behavior.defaultPlacement}
                onChange={(e) =>
                  onUpdateBehavior({ defaultPlacement: e.target.value as Placement })
                }
                className="w-full cursor-pointer rounded-lg border border-white/[0.1] bg-[#202126] px-3 py-2 text-xs text-white focus-visible:outline-2 focus-visible:outline-[#8b8ef8]"
              >
                {PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <SliderRow
                label="Popover width"
                value={theme.popoverWidth}
                min={260}
                max={440}
                unit="px"
                onChange={(popoverWidth) => onUpdateTheme({ popoverWidth })}
              />
              <SliderRow
                label="Target offset"
                value={behavior.offset}
                min={4}
                max={32}
                unit="px"
                onChange={(offset) => onUpdateBehavior({ offset })}
              />
              <SwitchRow
                label="Show caret arrow"
                checked={theme.arrowEnabled}
                onChange={(arrowEnabled) => onUpdateTheme({ arrowEnabled })}
              />
              <SliderRow
                label="Arrow size"
                value={theme.arrowSize}
                min={6}
                max={16}
                unit="px"
                onChange={(arrowSize) => onUpdateTheme({ arrowSize })}
              />
            </div>

            <div className="space-y-1 border-t border-white/[0.07] pt-4">
              <p className="mb-1.5 text-xs font-medium text-[#9ca3af]">Visible Controls</p>
              <SwitchRow
                label="Show title"
                checked={behavior.showTitle}
                onChange={(showTitle) => onUpdateBehavior({ showTitle })}
              />
              <SwitchRow
                label="Show close (×)"
                checked={behavior.showClose}
                onChange={(showClose) => onUpdateBehavior({ showClose })}
              />
              <SwitchRow
                label="Show Back button"
                checked={behavior.showBack}
                onChange={(showBack) => onUpdateBehavior({ showBack })}
              />
              <SwitchRow
                label="Show Skip button"
                checked={behavior.showSkip}
                onChange={(showSkip) => onUpdateBehavior({ showSkip })}
              />
              <SwitchRow
                label="Show Next button"
                checked={behavior.showNext}
                onChange={(showNext) => onUpdateBehavior({ showNext })}
              />
              <SwitchRow
                label="Show progress"
                checked={behavior.showProgress}
                onChange={(showProgress) => onUpdateBehavior({ showProgress })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-white/[0.07] pt-4">
              {(['next', 'done', 'back', 'skip'] as const).map((key) => (
                <label key={key} className="space-y-1">
                  <span className="block text-[11px] font-medium capitalize text-[#8e95a2]">
                    {key} label
                  </span>
                  <input
                    type="text"
                    value={behavior.labels[key]}
                    onChange={(e) =>
                      onUpdateBehavior({
                        labels: { ...behavior.labels, [key]: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-white/[0.1] bg-[#202126] px-2.5 py-1.5 text-xs text-white focus-visible:outline-2 focus-visible:outline-[#8b8ef8]"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {tab === 'behavior' && (
          <div className="space-y-5">
            <div className="space-y-1">
              <p className="mb-1.5 text-xs font-medium text-[#9ca3af]">Interaction Rules</p>
              <SwitchRow
                label="Keyboard shortcuts (← / → / Esc)"
                checked={behavior.keyboard}
                onChange={(keyboard) => onUpdateBehavior({ keyboard })}
              />
              <SwitchRow
                label="Allow clicking target element"
                checked={behavior.allowInteraction || behavior.requireTargetClick}
                onChange={(allowInteraction) => onUpdateBehavior({ allowInteraction })}
              />
              <SwitchRow
                label="Require target click to advance"
                checked={behavior.requireTargetClick}
                onChange={(requireTargetClick) =>
                  onUpdateBehavior({
                    requireTargetClick,
                    showNext: !requireTargetClick,
                    allowInteraction: requireTargetClick ? true : behavior.allowInteraction,
                  })
                }
              />
              <SwitchRow
                label="Loop back to first step"
                checked={behavior.loop}
                onChange={(loop) => onUpdateBehavior({ loop })}
              />
              <SwitchRow
                label="Smooth scroll to targets"
                checked={behavior.smoothScroll}
                onChange={(smoothScroll) => onUpdateBehavior({ smoothScroll })}
              />
              <SwitchRow
                label="Remember completion (localStorage)"
                checked={behavior.rememberCompletion}
                onChange={(rememberCompletion) => onUpdateBehavior({ rememberCompletion })}
              />
            </div>

            <div className="space-y-2 border-t border-white/[0.07] pt-4">
              <p className="text-xs font-medium text-[#9ca3af]">Backdrop Click Action</p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#141518] p-1">
                {(['close', 'next', 'none'] as OverlayClickBehavior[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateBehavior({ overlayClickBehavior: mode })}
                    className={`cursor-pointer whitespace-nowrap rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                      behavior.overlayClickBehavior === mode
                        ? 'bg-[#2a2c34] text-white'
                        : 'text-[#8e95a2] hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-white/[0.07] pt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#9ca3af]">Live Callback Log</p>
                {eventLog.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearLog}
                    className="cursor-pointer text-[11px] text-[#8e95a2] hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="max-h-40 overflow-y-auto rounded-lg border border-white/[0.07] bg-[#121316] p-2.5 font-mono text-[11px]">
                {eventLog.length === 0 ? (
                  <p className="text-[#6b7280]">
                    Launch the spotlight tour to inspect live lifecycle callbacks.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {eventLog.map((entry) => (
                      <li key={entry.id} className="flex gap-2 text-[#cbd5e1]">
                        <span className="shrink-0 tabular-nums text-[#6b7280]">{entry.time}</span>
                        <span>{entry.message}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'code' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-[#141518] p-1">
                {(['vanilla', 'react', 'css', 'json'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setCodeFormat(fmt)}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium uppercase transition-colors ${
                      codeFormat === fmt
                        ? 'bg-[#2a2c34] text-white'
                        : 'text-[#8e95a2] hover:text-white'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-[#23242a] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#2c2e36]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <pre className="max-h-[460px] overflow-auto rounded-xl border border-white/[0.08] bg-[#111214] p-3.5 font-mono text-[11.5px] leading-relaxed text-[#d4d8e0]">
              <code>{generatedCode}</code>
            </pre>
          </div>
        )}
      </div>
    </aside>
  );
}
