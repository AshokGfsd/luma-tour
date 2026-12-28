export type PlacementSide = 'top' | 'bottom' | 'left' | 'right';
export type PlacementAlign = 'start' | 'center' | 'end';
export type Placement =
  | 'auto'
  | 'center'
  | PlacementSide
  | `${PlacementSide}-${PlacementAlign}`;

export type ProgressStyle = 'dots' | 'bar' | 'fraction' | 'none';
export type OverlayClickBehavior = 'none' | 'close' | 'next';
export type GlowPresetName =
  | 'spectral'
  | 'oceanic'
  | 'ember'
  | 'monochrome'
  | 'solaris'
  | 'none';

export type ThemePresetName =
  | 'spectral'
  | 'oceanic'
  | 'ember'
  | 'monochrome'
  | 'porcelain'
  | 'solaris';

export type TourTarget =
  | string
  | HTMLElement
  | (() => HTMLElement | null)
  | null;

export interface TourMedia {
  type: 'image' | 'video' | 'html';
  src?: string;
  alt?: string;
  content?: string;
  height?: number;
}

export interface TourAdvanceOn {
  /** Optional CSS selector to listen on. Defaults to the step target. */
  selector?: string;
  event: 'click' | 'input' | 'change' | 'submit';
}

export interface TourStep {
  /** Unique identifier for analytics, persistence, and callbacks. */
  id: string;
  /** Target element selector, HTMLElement, resolver function, or null for centered modal step. */
  target: TourTarget;
  /** Heading displayed at the top of the popover. */
  title: string;
  /** Body copy (plain text, or HTML when allowHtml is true). */
  description: string;
  /** Allow rendering HTML string inside description. Defaults to false for safety. */
  allowHtml?: boolean;
  /** Optional visual attachment shown inside the popover. */
  media?: TourMedia;
  /** Preferred popover placement relative to target. */
  placement?: Placement;
  /** Gap in pixels between target spotlight and popover card. */
  offset?: number;
  /** Per-step spotlight padding override in pixels. */
  padding?: number;
  /** Per-step spotlight corner radius override in pixels. */
  radius?: number;
  /** Per-step highlight ring color override. */
  highlightRingColor?: string;
  /** Per-step glow preset override. */
  glowPreset?: GlowPresetName;
  /** Per-step 4-stop glow palette override. */
  glowColors?: [string, string, string, string];
  /** Override visibility of controls on this step. */
  showClose?: boolean;
  showBack?: boolean;
  showSkip?: boolean;
  showNext?: boolean;
  showProgress?: boolean;
  /** Custom button label overrides for this step. */
  nextLabel?: string;
  prevLabel?: string;
  skipLabel?: string;
  doneLabel?: string;
  /** Allow clicking/interacting directly with the highlighted target element. */
  allowInteraction?: boolean;
  /**
   * Require the user to click the highlighted target element to advance.
   * Automatically enables target click-through (blocking clicks outside the cutout),
   * hides the Next button unless showNext is explicitly true, blocks forward
   * dot-jumping / ArrowRight bypass, and advances when the target is clicked.
   */
  requireTargetClick?: boolean;
  /** Optional delay in milliseconds before auto-advancing after target click or advanceOn. */
  advanceDelay?: number;
  /** Hide the dimmed backdrop overlay for this step. */
  disableOverlay?: boolean;
  /** Scroll the target element into view before displaying this step. */
  scrollToTarget?: boolean;
  /** Scroll behavior passed to scrollIntoView. */
  scrollBehavior?: ScrollBehavior;
  /** Advance automatically when the user interacts with the target element. */
  advanceOn?: TourAdvanceOn;
  /** Predicate to conditionally include or skip this step dynamically. */
  when?: () => boolean;
  /** Arbitrary custom metadata passed through callbacks. */
  data?: Record<string, unknown>;
  /** Async guard before entering this step. Return false to cancel navigation. */
  onBeforeEnter?: (step: TourStep, index: number) => boolean | void | Promise<boolean | void>;
  /** Called right after this step is rendered and positioned. */
  onEnter?: (step: TourStep, index: number) => void;
  /** Async guard before leaving this step. Return false to cancel navigation. */
  onBeforeLeave?: (step: TourStep, index: number) => boolean | void | Promise<boolean | void>;
  /** Called after leaving this step. */
  onLeave?: (step: TourStep, index: number) => void;
}

export interface TourLabels {
  next: string;
  back: string;
  skip: string;
  done: string;
  closeAria: string;
  stepOf: (current: number, total: number) => string;
}

export interface TourTheme {
  name?: string;
  mode: 'dark' | 'light';
  /** Main popover background color. */
  surfaceBg: string;
  /** Popover 1px hairline border color. */
  surfaceBorder: string;
  /** Title text color. */
  titleColor: string;
  /** Body copy text color. */
  textColor: string;
  /** Secondary/muted text and inactive dot color. */
  mutedColor: string;
  /** Active progress indicator dot / bar fill color. */
  accentColor: string;
  /** Primary button background. */
  buttonBg: string;
  /** Primary button hover background. */
  buttonHoverBg: string;
  /** Primary button text color. */
  buttonText: string;
  /** Secondary (Back / Skip) button background. */
  secondaryButtonBg: string;
  /** Secondary button text color. */
  secondaryButtonText: string;
  /** Popover border radius in pixels. */
  radius: number;
  /** Popover width in pixels. */
  popoverWidth: number;
  /** CSS font-family override. */
  fontFamily: string;
  /** Popover drop shadow. */
  shadow: string;
  /** Backdrop overlay fill color. */
  backdropColor: string;
  /** Backdrop opacity (0 to 1). */
  backdropOpacity: number;
  /** Backdrop CSS blur in pixels. */
  backdropBlur: number;
  /** Crisp inner ring stroke color around the highlighted target. */
  ringColor: string;
  /** Ring stroke thickness in pixels. */
  ringWidth: number;
  /** Outer soft halo color around the spotlight ring. */
  ringOuterColor: string;
  /** Enable soft outer halo glow on spotlight ring. */
  ringGlow: boolean;
  /** Default subtle pulse animation on spotlight ring. */
  ringPulse: boolean;
  /** Default padding around highlighted target element in pixels. */
  ringPadding: number;
  /** Extra corner radius added to the target spotlight ring in pixels. */
  ringRadius: number;
  /** Enable bottom ambient spectral aurora glow inside the popover card. */
  glowEnabled: boolean;
  /** Named glow preset. */
  glowPreset: GlowPresetName;
  /** 4 color stops distributed horizontally along the bottom edge of the popover. */
  glowColors: [string, string, string, string];
  /** Glow opacity intensity (0 to 1). */
  glowIntensity: number;
  /** Glow gaussian blur in pixels. */
  glowBlur: number;
  /** Glow vertical spread height in pixels. */
  glowHeight: number;
  /** Render connecting caret arrow pointing toward the highlighted element. */
  arrowEnabled: boolean;
  /** Caret arrow size in pixels. */
  arrowSize: number;
}

export interface TourOptions {
  /** Tour ID used for localStorage persistence and scoped attributes. */
  id?: string;
  /** Ordered array of tour steps. */
  steps: TourStep[];
  /** Starting step index when start() is called without an argument. */
  initialStep?: number;
  /** Theme preset name or custom partial theme overrides. */
  theme?: ThemePresetName | Partial<TourTheme>;
  /** Popover progress indicator format. */
  progressStyle?: ProgressStyle;
  /** Show close (X) icon button in top right. */
  showClose?: boolean;
  /** Show Back button on steps after the first. */
  showBack?: boolean;
  /** Show Skip button to exit the tour early. */
  showSkip?: boolean;
  /** Show Next / Done button by default. Can be overridden per step. */
  showNext?: boolean;
  /** Show step title heading. */
  showTitle?: boolean;
  /** Show step progress indicator. */
  showProgress?: boolean;
  /** Default placement applied to steps that omit placement. */
  defaultPlacement?: Placement;
  /** Default gap in pixels between target spotlight and popover. */
  offset?: number;
  /** Custom button and accessibility labels. */
  labels?: Partial<TourLabels>;
  /** Enable keyboard navigation (ArrowRight, ArrowLeft, Escape). */
  keyboard?: boolean;
  /** Action triggered when clicking the dimmed backdrop overlay. */
  overlayClickBehavior?: OverlayClickBehavior;
  /** Allow navigating from the last step back to the first. */
  loop?: boolean;
  /** Smoothly scroll offscreen targets into view. */
  smoothScroll?: boolean;
  /** Viewport margin offset in pixels when scrolling targets into view. */
  scrollOffset?: number;
  /** Allow interacting with highlighted targets by default. */
  allowInteraction?: boolean;
  /** Persist completion state in localStorage so returning users do not see the tour again. */
  rememberCompletion?: boolean;
  /** Persist current step index in localStorage to resume on reload. */
  persistProgress?: boolean;
  /** Custom localStorage key override. */
  storageKey?: string;
  /** Delay in milliseconds before autoStart runs. */
  autoStartDelay?: number;
  /** Base z-index for the backdrop, ring, and popover layers. */
  zIndex?: number;
  /** Trap keyboard focus inside the popover while active. */
  trapFocus?: boolean;
  /** Animation duration in milliseconds for transitions. */
  animationDuration?: number;
  /** Accessible label for the tour dialog. */
  ariaLabel?: string;
  /** Skip steps whose target element cannot be found in the DOM instead of centering. */
  skipMissingTargets?: boolean;
  /** Callbacks */
  onStart?: (step: TourStep, index: number) => void;
  onStepChange?: (step: TourStep, index: number, direction: 'next' | 'prev' | 'jump') => void;
  onNext?: (step: TourStep, index: number) => void;
  onPrev?: (step: TourStep, index: number) => void;
  onSkip?: (step: TourStep, index: number) => void;
  onComplete?: (lastStep: TourStep | null) => void;
  onClose?: (step: TourStep | null, index: number, reason: 'close' | 'escape' | 'overlay' | 'complete' | 'skip') => void;
  onTargetMissing?: (step: TourStep, index: number) => void;
  onProgressChange?: (percent: number, index: number, total: number) => void;
}

export interface TourEventMap {
  start: { step: TourStep; index: number };
  stepChange: { step: TourStep; index: number; direction: 'next' | 'prev' | 'jump' };
  next: { step: TourStep; index: number };
  prev: { step: TourStep; index: number };
  skip: { step: TourStep; index: number };
  complete: { lastStep: TourStep | null };
  close: {
    step: TourStep | null;
    index: number;
    reason: 'close' | 'escape' | 'overlay' | 'complete' | 'skip';
  };
  targetMissing: { step: TourStep; index: number };
  progress: { percent: number; index: number; total: number };
}

export type TourEventName = keyof TourEventMap;
export type TourEventListener<K extends TourEventName> = (payload: TourEventMap[K]) => void;

export interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface ComputedPosition {
  top: number;
  left: number;
  side: PlacementSide | 'center';
  align: PlacementAlign;
  arrowOffset: number;
  arrowSide: PlacementSide | 'none';
}
