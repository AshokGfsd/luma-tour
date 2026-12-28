import { Check, Play } from 'lucide-react';
import { THEME_PRESETS } from '../../packages/luma-tour/src/themes';
import type { ThemePresetName } from '../../packages/luma-tour/src/types';
import { TourPopoverPreview } from './TourPopoverPreview';

interface ThemesViewProps {
  activePreset: ThemePresetName | 'custom';
  onApplyPreset: (preset: ThemePresetName) => void;
  onPreviewPresetTour: (preset: ThemePresetName) => void;
}

const PRESET_DESCRIPTIONS: Record<ThemePresetName, string> = {
  spectral: 'Deep charcoal surface with the signature four-stop aurora glow and periwinkle ring.',
  oceanic: 'Cool midnight slate glass paired with cyan, indigo, and soft teal illumination.',
  ember: 'Warm obsidian frame accented by burnt orange, crimson, and golden glow.',
  monochrome: 'High-contrast minimal neutral card with crisp white action button and zero glow.',
  solaris: 'Rich warm charcoal lit with amber, rose, and sunlit gold edge gradients.',
  porcelain: 'Clean light-mode white surface with refined slate typography and muted aura.',
};

export function ThemesView({
  activePreset,
  onApplyPreset,
  onPreviewPresetTour,
}: ThemesViewProps) {
  const keys = Object.keys(THEME_PRESETS) as ThemePresetName[];

  return (
    <div className="space-y-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold tracking-[-0.025em] text-white">
          Built-in themes
        </h1>
        <p className="text-sm leading-relaxed text-[#9ca3af]">
          Start from any preset and fine-tune colors, glow stops, spotlight stroke, radius, and
          backdrop blur inside the playground or directly in code.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {keys.map((key) => {
          const preset = THEME_PRESETS[key];
          const isActive = activePreset === key;
          return (
            <div
              key={key}
              className="flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.08] bg-[#17181b] p-5"
            >
              <div
                className={`flex min-h-[210px] items-center justify-center rounded-xl p-5 ${
                  preset.mode === 'light' ? 'bg-[#e9ecf2]' : 'bg-[#101114]'
                }`}
              >
                <TourPopoverPreview
                  theme={preset}
                  title="Visual edit tool"
                  description="Select, annotate, or restyle elements directly in the preview."
                  stepIndex={0}
                  totalSteps={4}
                  progressStyle="dots"
                  showTitle
                  showClose
                  showBack={false}
                  showSkip={false}
                  showProgress
                  labels={{ next: 'Next', back: 'Back', skip: 'Skip', done: 'Done' }}
                  arrowSide="none"
                  compact
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-white">{preset.name}</h2>
                  <span className="text-xs text-[#8e95a2]">
                    {preset.mode === 'light' ? 'Light' : 'Dark'}
                    <span className="mx-1.5 text-white/20">·</span>
                    {preset.glowEnabled ? 'Aurora glow' : 'Clean flat'}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-[#9ca3af]">
                  {PRESET_DESCRIPTIONS[key]}
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onApplyPreset(key)}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#8b8ef8]/20 text-white'
                        : 'bg-[#26282f] text-[#e5e7eb] hover:bg-[#31343e]'
                    }`}
                  >
                    {isActive && <Check className="h-3.5 w-3.5" />}
                    {isActive ? 'Active theme' : 'Apply theme'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onPreviewPresetTour(key)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.1] px-3 py-2 text-xs font-medium text-[#d1d5db] transition-colors hover:border-white/20 hover:text-white"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Try live
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
