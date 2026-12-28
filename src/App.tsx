import { useCallback, useEffect, useRef, useState } from 'react';
import { createTour, LumaTour, THEME_PRESETS } from '../packages/luma-tour/src/index';
import type { ThemePresetName, TourTheme } from '../packages/luma-tour/src/index';
import { CustomizerPanel, type TourBehaviorConfig } from './components/CustomizerPanel';
import { DocsView } from './components/DocsView';
import { EditorStage } from './components/EditorStage';
import { PackageView } from './components/PackageView';
import { ThemesView } from './components/ThemesView';
import { DEMO_TOUR_STEPS } from './data/studioData';

type RouteView = 'playground' | 'themes' | 'docs' | 'package';

const DEFAULT_BEHAVIOR: TourBehaviorConfig = {
  id: 'luma-demo',
  progressStyle: 'dots',
  defaultPlacement: 'bottom-end',
  offset: 14,
  showTitle: true,
  showClose: true,
  showBack: false,
  showSkip: false,
  showNext: true,
  showProgress: true,
  keyboard: true,
  overlayClickBehavior: 'close',
  loop: false,
  smoothScroll: true,
  allowInteraction: false,
  requireTargetClick: false,
  rememberCompletion: false,
  labels: {
    next: 'Next',
    back: 'Back',
    skip: 'Skip',
    done: 'Done',
  },
};

function formatTime(): string {
  const now = new Date();
  return now.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function App() {
  const [view, setView] = useState<RouteView>('playground');
  const [activePreset, setActivePreset] = useState<ThemePresetName | 'custom'>('spectral');
  const [theme, setTheme] = useState<TourTheme>(() => ({
    ...THEME_PRESETS.spectral,
    glowColors: [...THEME_PRESETS.spectral.glowColors] as [string, string, string, string],
  }));
  const [behavior, setBehavior] = useState<TourBehaviorConfig>(DEFAULT_BEHAVIOR);
  const [previewStepIndex, setPreviewStepIndex] = useState(0);
  const [isLiveTourActive, setIsLiveTourActive] = useState(false);
  const [isTourCompleted, setIsTourCompleted] = useState(false);
  const [eventLog, setEventLog] = useState<Array<{ id: number; time: string; message: string }>>(
    []
  );

  const tourRef = useRef<LumaTour | null>(null);
  const logSeqRef = useRef(0);

  const pushLog = useCallback((message: string) => {
    logSeqRef.current += 1;
    const entry = { id: logSeqRef.current, time: formatTime(), message };
    setEventLog((prev) => [entry, ...prev].slice(0, 30));
  }, []);

  useEffect(() => {
    const instance = createTour({
      id: DEFAULT_BEHAVIOR.id,
      theme: THEME_PRESETS.spectral,
      steps: DEMO_TOUR_STEPS,
      progressStyle: DEFAULT_BEHAVIOR.progressStyle,
      defaultPlacement: DEFAULT_BEHAVIOR.defaultPlacement,
      offset: DEFAULT_BEHAVIOR.offset,
      showTitle: DEFAULT_BEHAVIOR.showTitle,
      showClose: DEFAULT_BEHAVIOR.showClose,
      showBack: DEFAULT_BEHAVIOR.showBack,
      showSkip: DEFAULT_BEHAVIOR.showSkip,
      showNext: DEFAULT_BEHAVIOR.showNext,
      showProgress: DEFAULT_BEHAVIOR.showProgress,
      keyboard: DEFAULT_BEHAVIOR.keyboard,
      overlayClickBehavior: DEFAULT_BEHAVIOR.overlayClickBehavior,
      loop: DEFAULT_BEHAVIOR.loop,
      smoothScroll: DEFAULT_BEHAVIOR.smoothScroll,
      allowInteraction: DEFAULT_BEHAVIOR.allowInteraction,
      rememberCompletion: DEFAULT_BEHAVIOR.rememberCompletion,
      labels: DEFAULT_BEHAVIOR.labels,
      onStart: (step, index) => {
        setIsLiveTourActive(true);
        setPreviewStepIndex(index);
        pushLog(`start -> step ${index + 1} (${step.id})`);
      },
      onStepChange: (step, index, direction) => {
        setPreviewStepIndex(index);
        pushLog(`stepChange [${direction}] -> ${index + 1} (${step.id})`);
      },
      onSkip: (step, index) => {
        pushLog(`skip -> step ${index + 1} (${step.id})`);
      },
      onComplete: () => {
        setIsTourCompleted(instance.isCompleted());
        pushLog('complete -> tour finished');
      },
      onClose: (_step, index, reason) => {
        setIsLiveTourActive(false);
        pushLog(`close (${reason}) at step ${index + 1}`);
      },
    });
    tourRef.current = instance;
    setIsTourCompleted(instance.isCompleted());

    return () => {
      instance.destroy();
      tourRef.current = null;
    };
  }, [pushLog]);

  // Keep live running tour synced in real time when user tweaks controls
  useEffect(() => {
    if (!tourRef.current) return;
    tourRef.current.updateOptions({
      theme,
      steps: DEMO_TOUR_STEPS.map((step) => ({
        ...step,
        requireTargetClick: behavior.requireTargetClick,
      })),
      progressStyle: behavior.progressStyle,
      defaultPlacement: behavior.defaultPlacement,
      offset: behavior.offset,
      showTitle: behavior.showTitle,
      showClose: behavior.showClose,
      showBack: behavior.showBack,
      showSkip: behavior.showSkip,
      showNext: behavior.showNext,
      showProgress: behavior.showProgress,
      keyboard: behavior.keyboard,
      overlayClickBehavior: behavior.overlayClickBehavior,
      loop: behavior.loop,
      smoothScroll: behavior.smoothScroll,
      allowInteraction: behavior.allowInteraction || behavior.requireTargetClick,
      rememberCompletion: behavior.rememberCompletion,
      labels: behavior.labels,
    });
  }, [theme, behavior]);

  const handleSelectPreset = useCallback((preset: ThemePresetName) => {
    setActivePreset(preset);
    const chosen = THEME_PRESETS[preset];
    setTheme({
      ...chosen,
      glowColors: [...chosen.glowColors] as [string, string, string, string],
    });
  }, []);

  const handleUpdateTheme = useCallback((partial: Partial<TourTheme>) => {
    setActivePreset('custom');
    setTheme((prev) => ({
      ...prev,
      ...partial,
      glowColors: partial.glowColors
        ? ([...partial.glowColors] as [string, string, string, string])
        : prev.glowColors,
    }));
  }, []);

  const handleUpdateBehavior = useCallback((partial: Partial<TourBehaviorConfig>) => {
    setBehavior((prev) => ({
      ...prev,
      ...partial,
      labels: partial.labels ? { ...prev.labels, ...partial.labels } : prev.labels,
    }));
  }, []);

  const handleResetDefaults = useCallback(() => {
    setActivePreset('spectral');
    setTheme({
      ...THEME_PRESETS.spectral,
      glowColors: [...THEME_PRESETS.spectral.glowColors] as [string, string, string, string],
    });
    setBehavior(DEFAULT_BEHAVIOR);
    pushLog('reset -> restored default Spectral configuration');
  }, [pushLog]);

  const handleStartLiveTour = useCallback(
    (startIdx?: number) => {
      const startFromPlayground = () => {
        if (!tourRef.current) return;
        tourRef.current.reset();
        setIsTourCompleted(false);
        tourRef.current.start(startIdx ?? 0);
      };

      if (view !== 'playground') {
        setView('playground');
        window.setTimeout(startFromPlayground, 120);
      } else {
        startFromPlayground();
      }
    },
    [view]
  );

  const handlePreviewPresetTour = useCallback(
    (preset: ThemePresetName) => {
      const chosen = THEME_PRESETS[preset];
      setActivePreset(preset);
      setTheme({
        ...chosen,
        glowColors: [...chosen.glowColors] as [string, string, string, string],
      });
      setView('playground');
      window.setTimeout(() => {
        if (!tourRef.current) return;
        tourRef.current.setTheme(chosen);
        tourRef.current.reset();
        setIsTourCompleted(false);
        tourRef.current.start(0);
      }, 120);
    },
    []
  );

  const handleResetCompletion = useCallback(() => {
    tourRef.current?.reset();
    setIsTourCompleted(false);
    pushLog('storage -> cleared completion key');
  }, [pushLog]);

  const navItems: Array<{ key: RouteView; label: string }> = [
    { key: 'playground', label: 'Playground' },
    { key: 'themes', label: 'Themes' },
    { key: 'docs', label: 'API Docs' },
    { key: 'package', label: 'Package' },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-[#111214] text-[#f3f4f6]">
      {/* Exact 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#111214]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-5 py-3.5 sm:gap-8 sm:px-8">
          <button
            type="button"
            onClick={() => setView('playground')}
            className="cursor-pointer whitespace-nowrap shrink-0 text-base font-semibold tracking-[-0.02em] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8b8ef8]"
          >
            Luma Tour
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 sm:flex"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setView(item.key)}
                className={`cursor-pointer whitespace-nowrap shrink-0 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8b8ef8] ${
                  view === item.key
                    ? 'font-medium text-white'
                    : 'text-[#9ca3af] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => handleStartLiveTour(0)}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#2a2c34] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#363943] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b8ef8]"
          >
            Start Tour
          </button>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-between border-b border-white/[0.06] bg-[#131418] px-5 py-2 sm:hidden"
      >
        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setView(item.key)}
            className={`cursor-pointer whitespace-nowrap shrink-0 text-xs transition-colors ${
              view === item.key
                ? 'font-semibold text-white'
                : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-[1360px] px-5 py-7 sm:px-8 sm:py-9">
        {view === 'playground' && (
          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_350px]">
            <EditorStage
              theme={theme}
              progressStyle={behavior.progressStyle}
              defaultPlacement={behavior.defaultPlacement}
              showTitle={behavior.showTitle}
              showClose={behavior.showClose}
              showBack={behavior.showBack}
              showSkip={behavior.showSkip}
              showNext={behavior.showNext}
              showProgress={behavior.showProgress}
              requireTargetClick={behavior.requireTargetClick}
              labels={behavior.labels}
              offset={behavior.offset}
              previewStepIndex={previewStepIndex}
              setPreviewStepIndex={setPreviewStepIndex}
              isLiveTourActive={isLiveTourActive}
              onStartLiveTour={() => handleStartLiveTour(0)}
              onResetTour={handleResetCompletion}
              isTourCompleted={isTourCompleted}
            />

            <CustomizerPanel
              theme={theme}
              activePreset={activePreset}
              behavior={behavior}
              eventLog={eventLog}
              onSelectPreset={handleSelectPreset}
              onUpdateTheme={handleUpdateTheme}
              onUpdateBehavior={handleUpdateBehavior}
              onResetDefaults={handleResetDefaults}
              onClearLog={() => setEventLog([])}
            />
          </div>
        )}

        {view === 'themes' && (
          <ThemesView
            activePreset={activePreset}
            onApplyPreset={(preset) => {
              handleSelectPreset(preset);
              setView('playground');
            }}
            onPreviewPresetTour={handlePreviewPresetTour}
          />
        )}

        {view === 'docs' && <DocsView />}

        {view === 'package' && <PackageView />}
      </main>

      <footer className="mt-10 border-t border-white/[0.07]">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs text-[#7c8392] sm:px-8">
          <span>Luma Tour — MIT Licensed npm package</span>
          <div className="flex items-center gap-5">
            <a
              href="https://www.npmjs.com/package/luma-tour"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap hover:text-white"
            >
              npm
            </a>
            <button
              type="button"
              onClick={() => setView('docs')}
              className="cursor-pointer whitespace-nowrap hover:text-white"
            >
              Documentation
            </button>
            <button
              type="button"
              onClick={() => setView('package')}
              className="cursor-pointer whitespace-nowrap hover:text-white"
            >
              Package
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
