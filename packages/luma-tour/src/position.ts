import type {
  ComputedPosition,
  Placement,
  PlacementAlign,
  PlacementSide,
  RectBox,
  TourOptions,
  TourStep,
  TourTheme,
  ViewportSize,
} from './types';

export function makeRect(top: number, left: number, width: number, height: number): RectBox {
  return {
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height,
  };
}

export function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

export function parsePlacement(placement: Placement = 'bottom'): {
  side: PlacementSide | 'auto' | 'center';
  align: PlacementAlign;
} {
  if (placement === 'auto') return { side: 'auto', align: 'center' };
  if (placement === 'center') return { side: 'center', align: 'center' };
  const [rawSide, rawAlign] = placement.split('-') as [PlacementSide, PlacementAlign?];
  return {
    side: rawSide,
    align: rawAlign ?? 'center',
  };
}

export function computeSpotlightRect(
  target: RectBox,
  padding = 4,
  viewport?: ViewportSize
): RectBox {
  const rawTop = target.top - padding;
  const rawLeft = target.left - padding;
  const rawWidth = target.width + padding * 2;
  const rawHeight = target.height + padding * 2;

  if (!viewport) {
    return makeRect(rawTop, rawLeft, rawWidth, rawHeight);
  }

  const top = Math.max(0, rawTop);
  const left = Math.max(0, rawLeft);
  const right = Math.min(viewport.width, rawLeft + rawWidth);
  const bottom = Math.min(viewport.height, rawTop + rawHeight);

  return makeRect(top, left, Math.max(0, right - left), Math.max(0, bottom - top));
}

export function resolveSide(
  preferred: PlacementSide | 'auto',
  target: RectBox,
  popoverSize: { width: number; height: number },
  viewport: ViewportSize,
  offset: number,
  margin = 12
): PlacementSide {
  const spaceBottom = viewport.height - target.bottom - offset - margin;
  const spaceTop = target.top - offset - margin;
  const spaceRight = viewport.width - target.right - offset - margin;
  const spaceLeft = target.left - offset - margin;

  const fits = (side: PlacementSide): boolean => {
    if (side === 'bottom') return spaceBottom >= popoverSize.height;
    if (side === 'top') return spaceTop >= popoverSize.height;
    if (side === 'right') return spaceRight >= popoverSize.width;
    return spaceLeft >= popoverSize.width;
  };

  if (preferred !== 'auto' && fits(preferred)) {
    return preferred;
  }

  const order: PlacementSide[] =
    preferred === 'top'
      ? ['top', 'bottom', 'right', 'left']
      : preferred === 'left'
        ? ['left', 'right', 'bottom', 'top']
        : preferred === 'right'
          ? ['right', 'left', 'bottom', 'top']
          : ['bottom', 'top', 'right', 'left'];

  for (const side of order) {
    if (fits(side)) return side;
  }

  // Fallback to whichever side has the most available space relative to need
  const scores: Array<{ side: PlacementSide; score: number }> = [
    { side: 'bottom', score: spaceBottom - popoverSize.height },
    { side: 'top', score: spaceTop - popoverSize.height },
    { side: 'right', score: spaceRight - popoverSize.width },
    { side: 'left', score: spaceLeft - popoverSize.width },
  ];
  scores.sort((a, b) => b.score - a.score);
  return scores[0].side;
}

export function computePopoverPosition(params: {
  target: RectBox | null;
  popoverSize: { width: number; height: number };
  viewport: ViewportSize;
  placement?: Placement;
  offset?: number;
  margin?: number;
  arrowSize?: number;
}): ComputedPosition {
  const {
    target,
    popoverSize,
    viewport,
    placement = 'bottom',
    offset = 14,
    margin = 12,
    arrowSize = 10,
  } = params;

  const parsed = parsePlacement(placement);

  if (!target || parsed.side === 'center') {
    const left = clamp(
      (viewport.width - popoverSize.width) / 2,
      margin,
      viewport.width - popoverSize.width - margin
    );
    const top = clamp(
      (viewport.height - popoverSize.height) / 2,
      margin,
      viewport.height - popoverSize.height - margin
    );
    return {
      top: Math.round(top),
      left: Math.round(left),
      side: 'center',
      align: 'center',
      arrowOffset: 0,
      arrowSide: 'none',
    };
  }

  const side = resolveSide(parsed.side, target, popoverSize, viewport, offset, margin);
  const align = parsed.align;
  const edgePadding = Math.max(18, arrowSize + 10);

  let top = 0;
  let left = 0;
  let arrowOffset = 0;
  let arrowSide: PlacementSide = 'top';

  if (side === 'bottom' || side === 'top') {
    top = side === 'bottom' ? target.bottom + offset : target.top - popoverSize.height - offset;

    if (align === 'start') {
      left = target.left;
    } else if (align === 'end') {
      left = target.right - popoverSize.width;
    } else {
      left = target.left + target.width / 2 - popoverSize.width / 2;
    }

    left = clamp(left, margin, viewport.width - popoverSize.width - margin);
    top = clamp(top, margin, viewport.height - popoverSize.height - margin);

    const targetCenterX = target.left + target.width / 2;
    arrowOffset = clamp(targetCenterX - left, edgePadding, popoverSize.width - edgePadding);
    arrowSide = side === 'bottom' ? 'top' : 'bottom';
  } else {
    left = side === 'right' ? target.right + offset : target.left - popoverSize.width - offset;

    if (align === 'start') {
      top = target.top;
    } else if (align === 'end') {
      top = target.bottom - popoverSize.height;
    } else {
      top = target.top + target.height / 2 - popoverSize.height / 2;
    }

    left = clamp(left, margin, viewport.width - popoverSize.width - margin);
    top = clamp(top, margin, viewport.height - popoverSize.height - margin);

    const targetCenterY = target.top + target.height / 2;
    arrowOffset = clamp(targetCenterY - top, edgePadding, popoverSize.height - edgePadding);
    arrowSide = side === 'right' ? 'left' : 'right';
  }

  return {
    top: Math.round(top),
    left: Math.round(left),
    side,
    align,
    arrowOffset: Math.round(arrowOffset),
    arrowSide,
  };
}

export function filterActiveSteps(steps: TourStep[]): TourStep[] {
  return steps.filter((step) => {
    if (typeof step.when !== 'function') return true;
    try {
      return Boolean(step.when());
    } catch {
      return false;
    }
  });
}

export function getNextIndex(currentIndex: number, total: number, loop = false): number | null {
  if (total <= 0) return null;
  if (currentIndex + 1 < total) return currentIndex + 1;
  return loop ? 0 : null;
}

export function getPrevIndex(currentIndex: number, total: number, loop = false): number | null {
  if (total <= 0) return null;
  if (currentIndex - 1 >= 0) return currentIndex - 1;
  return loop ? total - 1 : null;
}

export function computeProgressPercent(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  const clamped = clamp(currentIndex + 1, 1, total);
  return Math.round((clamped / total) * 100);
}

/**
 * Returns true when forward navigation (ArrowRight, overlay 'next', forward dot jump)
 * must be blocked because the user is required to click the highlighted target element.
 */
export function isStepForwardLocked(step?: Pick<TourStep, 'requireTargetClick'> | null): boolean {
  return step?.requireTargetClick === true;
}

/**
 * Determines whether the primary Next / Done button should be rendered for a step.
 * Automatically returns false when requireTargetClick is enabled unless step.showNext is explicitly true.
 */
export function shouldShowNextButton(
  step: Pick<TourStep, 'showNext' | 'requireTargetClick'>,
  defaultShowNext = true
): boolean {
  if (typeof step.showNext === 'boolean') return step.showNext;
  if (step.requireTargetClick) return false;
  return defaultShowNext !== false;
}

/**
 * Determines whether clicking a progress dot to jump from currentIndex to targetIndex is permitted.
 */
export function canJumpToStep(
  currentIndex: number,
  targetIndex: number,
  currentStep?: Pick<TourStep, 'requireTargetClick'> | null
): boolean {
  if (targetIndex === currentIndex) return false;
  if (isStepForwardLocked(currentStep) && targetIndex > currentIndex) {
    return false;
  }
  return true;
}

export interface SnippetConfig {
  theme: TourTheme;
  options: Pick<
    TourOptions,
    | 'id'
    | 'progressStyle'
    | 'showClose'
    | 'showBack'
    | 'showSkip'
    | 'showTitle'
    | 'showNext'
    | 'showProgress'
    | 'defaultPlacement'
    | 'offset'
    | 'keyboard'
    | 'overlayClickBehavior'
    | 'loop'
    | 'smoothScroll'
    | 'allowInteraction'
    | 'rememberCompletion'
  > & {
    labels: { next: string; back: string; skip: string; done: string };
  };
  steps: Array<{
    id: string;
    target: string;
    title: string;
    description: string;
    requireTargetClick?: boolean;
  }>;
}

export function generateVanillaSnippet(config: SnippetConfig): string {
  const { theme, options, steps } = config;
  const themeJson = JSON.stringify(
    {
      mode: theme.mode,
      surfaceBg: theme.surfaceBg,
      surfaceBorder: theme.surfaceBorder,
      titleColor: theme.titleColor,
      textColor: theme.textColor,
      buttonBg: theme.buttonBg,
      buttonText: theme.buttonText,
      radius: theme.radius,
      popoverWidth: theme.popoverWidth,
      backdropOpacity: theme.backdropOpacity,
      backdropBlur: theme.backdropBlur,
      ringColor: theme.ringColor,
      ringWidth: theme.ringWidth,
      ringGlow: theme.ringGlow,
      ringPulse: theme.ringPulse,
      ringPadding: theme.ringPadding,
      ringRadius: theme.ringRadius,
      glowEnabled: theme.glowEnabled,
      glowPreset: theme.glowPreset,
      glowColors: theme.glowColors,
      glowIntensity: theme.glowIntensity,
      glowBlur: theme.glowBlur,
      arrowEnabled: theme.arrowEnabled,
      arrowSize: theme.arrowSize,
    },
    null,
    2
  ).replace(/\n/g, '\n  ');

  const stepsJson = JSON.stringify(steps, null, 2).replace(/\n/g, '\n  ');

  return `import { createTour } from 'luma-tour';
import 'luma-tour/styles.css';

const tour = createTour({
  id: '${options.id ?? 'onboarding'}',
  progressStyle: '${options.progressStyle ?? 'dots'}',
  defaultPlacement: '${options.defaultPlacement ?? 'bottom'}',
  offset: ${options.offset ?? 14},
  showClose: ${options.showClose ?? true},
  showBack: ${options.showBack ?? false},
  showSkip: ${options.showSkip ?? false},
  showTitle: ${options.showTitle ?? true},
  showNext: ${options.showNext ?? true},
  showProgress: ${options.showProgress ?? true},
  keyboard: ${options.keyboard ?? true},
  overlayClickBehavior: '${options.overlayClickBehavior ?? 'close'}',
  loop: ${options.loop ?? false},
  smoothScroll: ${options.smoothScroll ?? true},
  allowInteraction: ${options.allowInteraction ?? false},
  rememberCompletion: ${options.rememberCompletion ?? true},
  labels: {
    next: '${options.labels.next}',
    back: '${options.labels.back}',
    skip: '${options.labels.skip}',
    done: '${options.labels.done}',
  },
  theme: ${themeJson},
  steps: ${stepsJson},
  onComplete: () => {
    console.log('Tour completed');
  },
});

tour.start();`;
}

export function generateReactSnippet(config: SnippetConfig): string {
  const { theme, options, steps } = config;
  const stepsJson = JSON.stringify(steps, null, 2).replace(/\n/g, '\n      ');

  return `import { TourProvider, useTour } from 'luma-tour/react';
import 'luma-tour/styles.css';

function LaunchButton() {
  const { start, reset } = useTour();
  return (
    <button onClick={() => { reset(); start(); }}>
      Start Tour
    </button>
  );
}

export function App() {
  return (
    <TourProvider
      id="${options.id ?? 'onboarding'}"
      progressStyle="${options.progressStyle ?? 'dots'}"
      defaultPlacement="${options.defaultPlacement ?? 'bottom'}"
      offset={${options.offset ?? 14}}
      showClose={${options.showClose ?? true}}
      showBack={${options.showBack ?? false}}
      showSkip={${options.showSkip ?? false}}
      showNext={${options.showNext ?? true}}
      keyboard={${options.keyboard ?? true}}
      overlayClickBehavior="${options.overlayClickBehavior ?? 'close'}"
      rememberCompletion={${options.rememberCompletion ?? true}}
      labels={{
        next: '${options.labels.next}',
        back: '${options.labels.back}',
        skip: '${options.labels.skip}',
        done: '${options.labels.done}',
      }}
      theme={{
        surfaceBg: '${theme.surfaceBg}',
        ringColor: '${theme.ringColor}',
        ringGlow: ${theme.ringGlow},
        glowEnabled: ${theme.glowEnabled},
        glowColors: ${JSON.stringify(theme.glowColors)},
        glowIntensity: ${theme.glowIntensity},
        glowBlur: ${theme.glowBlur},
        radius: ${theme.radius},
        arrowEnabled: ${theme.arrowEnabled},
      }}
      steps={${stepsJson}}
    >
      <LaunchButton />
    </TourProvider>
  );
}`;
}

export function generateJsonConfig(config: SnippetConfig): string {
  return JSON.stringify(
    {
      id: config.options.id ?? 'onboarding',
      ...config.options,
      theme: config.theme,
      steps: config.steps,
    },
    null,
    2
  );
}
