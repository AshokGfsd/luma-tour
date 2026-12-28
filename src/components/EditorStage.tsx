import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Download,
  Layers,
  Monitor,
  Play,
  RotateCcw,
  Smartphone,
  Wand2,
} from 'lucide-react';
import { computePopoverPosition, makeRect } from '../../packages/luma-tour/src/index';
import { DEMO_TOUR_STEPS } from '../data/studioData';
import type { Placement, ProgressStyle, TourTheme } from '../../packages/luma-tour/src/index';
import { TourPopoverPreview } from './TourPopoverPreview';

interface EditorStageProps {
  theme: TourTheme;
  progressStyle: ProgressStyle;
  defaultPlacement: Placement;
  showTitle: boolean;
  showClose: boolean;
  showBack: boolean;
  showSkip: boolean;
  showNext: boolean;
  showProgress: boolean;
  requireTargetClick: boolean;
  labels: { next: string; back: string; skip: string; done: string };
  offset: number;
  previewStepIndex: number;
  setPreviewStepIndex: (index: number) => void;
  isLiveTourActive: boolean;
  onStartLiveTour: () => void;
  onResetTour: () => void;
  isTourCompleted: boolean;
}

export function EditorStage({
  theme,
  progressStyle,
  defaultPlacement,
  showTitle,
  showClose,
  showBack,
  showSkip,
  showNext,
  showProgress,
  requireTargetClick,
  labels,
  offset,
  previewStepIndex,
  setPreviewStepIndex,
  isLiveTourActive,
  onStartLiveTour,
  onResetTour,
  isTourCompleted,
}: EditorStageProps) {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [popoverHidden, setPopoverHidden] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const popoverWrapRef = useRef<HTMLDivElement | null>(null);
  const [hasMeasured, setHasMeasured] = useState(false);
  const [popPos, setPopPos] = useState<{
    left: number;
    top: number;
    arrowSide: 'top' | 'bottom' | 'left' | 'right' | 'none';
    arrowOffset: number;
  }>({ left: 0, top: 12, arrowSide: 'top', arrowOffset: 240 });

  const activeStep = DEMO_TOUR_STEPS[previewStepIndex] ?? DEMO_TOUR_STEPS[0];

  const recomputePreviewPos = useCallback(() => {
    const stageEl = stageRef.current;
    const canvasEl = canvasRef.current;
    const popEl = popoverWrapRef.current;
    if (!stageEl || !canvasEl) return;

    const canvasRect = canvasEl.getBoundingClientRect();
    const targetEl = stageEl.querySelector<HTMLElement>(activeStep.target);
    const popW = Math.min(theme.popoverWidth, Math.max(220, canvasRect.width - 24));
    const popH = popEl?.offsetHeight || 190;

    if (!targetEl) {
      setPopPos({
        left: Math.max(12, Math.round((canvasRect.width - popW) / 2)),
        top: 16,
        arrowSide: 'none',
        arrowOffset: 0,
      });
      setHasMeasured(true);
      return;
    }

    const tRect = targetEl.getBoundingClientRect();
    const relTarget = makeRect(
      tRect.top - canvasRect.top,
      tRect.left - canvasRect.left,
      tRect.width,
      tRect.height
    );

    const isToolbarTarget = previewStepIndex !== 2;
    const placement: Placement = isToolbarTarget
      ? defaultPlacement === 'center'
        ? 'center'
        : defaultPlacement.startsWith('bottom')
          ? defaultPlacement
          : 'bottom-end'
      : 'center';

    const computed = computePopoverPosition({
      target: relTarget,
      popoverSize: { width: popW, height: popH },
      viewport: { width: canvasRect.width, height: canvasRect.height },
      placement,
      offset: isToolbarTarget ? Math.max(8, offset) : offset,
      margin: 12,
      arrowSize: theme.arrowSize,
    });

    setPopPos({
      left: computed.left,
      top: isToolbarTarget ? Math.max(10, offset - 2) : computed.top,
      arrowSide: isToolbarTarget && placement !== 'center' ? 'top' : computed.arrowSide,
      arrowOffset: computed.arrowOffset,
    });
    setHasMeasured(true);
  }, [activeStep.target, defaultPlacement, offset, previewStepIndex, theme.arrowSize, theme.popoverWidth]);

  useLayoutEffect(() => {
    recomputePreviewPos();
  }, [recomputePreviewPos, viewportMode, popoverHidden, showBack, showSkip, showNext, showTitle, showProgress, progressStyle, requireTargetClick]);

  useEffect(() => {
    const onResize = () => recomputePreviewPos();
    window.addEventListener('resize', onResize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(recomputePreviewPos) : null;
    if (ro && stageRef.current) ro.observe(stageRef.current);
    return () => {
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [recomputePreviewPos]);

  const showEmbeddedPopover = !popoverHidden && !isLiveTourActive;

  const getRingStyle = (isHighlighted: boolean): React.CSSProperties => {
    if (!isHighlighted || isLiveTourActive) return {};
    return {
      borderColor: theme.ringColor,
      borderWidth: `${theme.ringWidth}px`,
      boxShadow: theme.ringGlow
        ? `0 0 0 2px ${theme.ringOuterColor}, 0 0 18px 1px ${theme.ringOuterColor}, inset 0 0 8px rgba(155,157,249,0.14)`
        : 'none',
    };
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Stage Intro Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold tracking-[-0.025em] text-white [text-wrap:balance]">
            Ambient product tours, built for total control
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#9ca3af]">
            Zero-dependency npm package with dark aurora popovers, glowing spotlight rings, React
            bindings, and live theming.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {isTourCompleted && (
            <button
              type="button"
              onClick={onResetTour}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-[#1d1e22] px-3 py-2 text-xs font-medium text-[#d1d5db] transition-colors hover:border-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b8ef8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset state
            </button>
          )}
          <button
            type="button"
            onClick={onStartLiveTour}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#f3f4f6] px-4 py-2 text-xs font-semibold text-[#111214] transition-colors hover:bg-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b8ef8]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Launch spotlight tour
          </button>
        </div>
      </div>

      {/* Simulated Editor Canvas matching reference screenshot */}
      <div
        ref={stageRef}
        className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#17181b]"
      >
        {/* Top Editor Toolbar */}
        <div className="flex items-center justify-end gap-4 border-b border-white/[0.08] bg-[#1b1c20] px-4 py-2.5 sm:justify-between">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="whitespace-nowrap text-xs font-medium text-[#d1d5db]">App Preview</span>
            <span className="text-xs text-white/25" aria-hidden="true">·</span>
            <div className="flex items-center rounded-lg bg-white/[0.05] p-0.5">
              <button
                type="button"
                onClick={() => setViewportMode('desktop')}
                aria-label="Desktop preview frame"
                className={`inline-flex cursor-pointer items-center justify-center rounded-md px-2 py-1 text-xs transition-colors ${
                  viewportMode === 'desktop'
                    ? 'bg-white/[0.11] text-white'
                    : 'text-[#8e95a2] hover:text-white'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('mobile')}
                aria-label="Mobile preview frame"
                className={`inline-flex cursor-pointer items-center justify-center rounded-md px-2 py-1 text-xs transition-colors ${
                  viewportMode === 'mobile'
                    ? 'bg-white/[0.11] text-white'
                    : 'text-[#8e95a2] hover:text-white'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-tour="layers-btn"
              onClick={() => {
                if (isLiveTourActive) return;
                if (requireTargetClick && previewStepIndex === 1) {
                  setPreviewStepIndex((previewStepIndex + 1) % DEMO_TOUR_STEPS.length);
                } else {
                  setPreviewStepIndex(1);
                }
                setPopoverHidden(false);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.1] bg-[#22242a] px-3 py-1.5 text-xs font-medium text-[#c8cdd6] transition-all hover:text-white"
              style={getRingStyle(previewStepIndex === 1 && showEmbeddedPopover)}
            >
              <Layers className="h-3.5 w-3.5" />
              Layers
            </button>

            <button
              type="button"
              data-tour="edit-btn"
              onClick={() => {
                if (isLiveTourActive) return;
                if (requireTargetClick && previewStepIndex === 0) {
                  setPreviewStepIndex((previewStepIndex + 1) % DEMO_TOUR_STEPS.length);
                } else {
                  setPreviewStepIndex(0);
                }
                setPopoverHidden(false);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.14] bg-[#232429] px-3.5 py-1.5 text-xs font-medium text-[#d4d8e0] transition-all hover:text-white ${
                previewStepIndex === 0 && showEmbeddedPopover && theme.ringPulse
                  ? 'animate-pulse'
                  : ''
              }`}
              style={getRingStyle(previewStepIndex === 0 && showEmbeddedPopover)}
            >
              <Wand2 className="h-3.5 w-3.5 opacity-80" />
              Edit
            </button>

            <button
              type="button"
              data-tour="publish-btn"
              onClick={() => {
                if (isLiveTourActive) return;
                if (requireTargetClick && previewStepIndex === 3) {
                  setPreviewStepIndex((previewStepIndex + 1) % DEMO_TOUR_STEPS.length);
                } else {
                  setPreviewStepIndex(3);
                }
                setPopoverHidden(false);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.12] bg-[#2a2d35] px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-[#343842]"
              style={getRingStyle(previewStepIndex === 3 && showEmbeddedPopover)}
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
          </div>
        </div>

        {/* Interactive Canvas Area */}
        <div
          ref={canvasRef}
          className="relative min-h-[430px] bg-[#141518] p-6 pt-12 sm:p-8 sm:pt-14"
        >
          {/* Subtle grid lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />

          {/* Embedded target mock surface */}
          <div
            data-tour="canvas-stage"
            onClick={() => {
              if (popoverHidden) {
                setPopoverHidden(false);
                return;
              }
              if (!isLiveTourActive && requireTargetClick && previewStepIndex === 2) {
                setPreviewStepIndex((previewStepIndex + 1) % DEMO_TOUR_STEPS.length);
              }
            }}
            className={`relative mx-auto mt-10 flex flex-col gap-5 rounded-xl border border-white/[0.07] bg-[#1a1b1f] p-6 transition-all duration-300 ${
              viewportMode === 'mobile' ? 'max-w-[360px]' : 'w-full'
            }`}
            style={getRingStyle(previewStepIndex === 2 && showEmbeddedPopover)}
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
              <div>
                <p className="text-[11px] font-medium text-[#8b91a0]">Dashboard / Billing</p>
                <h2 className="mt-1 text-base font-semibold text-[#f3f4f6]">
                  Quarterly Usage Overview
                </h2>
              </div>
              <span className="text-xs font-medium tabular-nums text-[#9ca3af]">
                Q4 2026
              </span>
            </div>

            <div className={`grid gap-4 ${viewportMode === 'mobile' ? 'grid-cols-1' : 'sm:grid-cols-3'}`}>
              <div className="border-t border-white/[0.08] pt-3">
                <p className="text-xs text-[#8b91a0]">Active Tours</p>
                <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">12</p>
              </div>
              <div className="border-t border-white/[0.08] pt-3">
                <p className="text-xs text-[#8b91a0]">Completion Rate</p>
                <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">84.6%</p>
              </div>
              <div className="border-t border-white/[0.08] pt-3">
                <p className="text-xs text-[#8b91a0]">Bundle Size</p>
                <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">4.8 kB</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                <span>Onboarding completion</span>
                <span className="tabular-nums text-[#d1d5db]">84%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div className="h-full w-[84%] rounded-full bg-[#8b8ef8]" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
              <span className="text-xs text-[#7c8392]">
                Click toolbar targets or step buttons to preview placement
              </span>
              <div className="flex items-center gap-2">
                {DEMO_TOUR_STEPS.map((step, i) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      setPreviewStepIndex(i);
                      setPopoverHidden(false);
                    }}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
                      previewStepIndex === i && showEmbeddedPopover
                        ? 'bg-white/[0.12] text-white'
                        : 'text-[#8b91a0] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Signature Popover dynamically aligned with computePopoverPosition */}
          {showEmbeddedPopover ? (
            <div
              ref={popoverWrapRef}
              className={`absolute z-20 ${hasMeasured ? 'opacity-100' : 'opacity-0'}`}
              style={{
                left: `${popPos.left}px`,
                top: `${popPos.top}px`,
                width: `${theme.popoverWidth}px`,
                maxWidth: 'calc(100% - 24px)',
              }}
            >
              <TourPopoverPreview
                theme={theme}
                title={activeStep.title}
                description={activeStep.description}
                stepIndex={previewStepIndex}
                totalSteps={DEMO_TOUR_STEPS.length}
                progressStyle={progressStyle}
                showTitle={showTitle}
                showClose={showClose}
                showBack={showBack}
                showSkip={showSkip}
                showNext={showNext}
                showProgress={showProgress}
                requireTargetClick={requireTargetClick}
                labels={labels}
                arrowSide={popPos.arrowSide}
                arrowAlignPx={popPos.arrowOffset}
                onStepClick={(i) => setPreviewStepIndex(i)}
                onPrev={() => setPreviewStepIndex(Math.max(0, previewStepIndex - 1))}
                onNext={() =>
                  setPreviewStepIndex((previewStepIndex + 1) % DEMO_TOUR_STEPS.length)
                }
                onSkip={() => setPopoverHidden(true)}
                onClose={() => setPopoverHidden(true)}
              />
            </div>
          ) : popoverHidden && !isLiveTourActive ? (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setPopoverHidden(false)}
                className="cursor-pointer rounded-lg border border-white/10 bg-[#232429] px-3.5 py-2 text-xs font-medium text-[#e5e7eb] transition-colors hover:bg-[#2c2e35]"
              >
                Show preview popover
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Feature Summary Strip — clean hairline dividers, no pill badges */}
      <div className="grid gap-6 border-t border-white/[0.08] pt-5 sm:grid-cols-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Zero dependencies</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#9ca3af]">
            Pure TypeScript DOM engine with SVG spotlight masks and optional React 18/19 hooks.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Auto-flip positioning</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#9ca3af]">
            12 placements with collision detection, dynamic arrow offsets, and ResizeObserver tracking.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Production lifecycle</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#9ca3af]">
            Async guards, conditional steps, advanceOn triggers, keyboard nav, and localStorage state.
          </p>
        </div>
      </div>
    </div>
  );
}
