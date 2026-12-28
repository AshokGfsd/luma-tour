import type { TourStep } from '../../packages/luma-tour/src/index';

export interface StudioDemoStep extends TourStep {
  target: string;
}

export const DEMO_TOUR_STEPS: StudioDemoStep[] = [
  {
    id: 'visual-edit-tool',
    target: '[data-tour="edit-btn"]',
    title: 'Visual edit tool',
    description:
      'Once your app loads, click Edit to select, annotate, or restyle elements directly in the preview.',
    placement: 'bottom-end',
  },
  {
    id: 'layers-panel',
    target: '[data-tour="layers-btn"]',
    title: 'Inspect component layers',
    description:
      'Browse nested elements cleanly and jump straight to any card, button, or container on screen.',
    placement: 'bottom',
  },
  {
    id: 'canvas-preview',
    target: '[data-tour="canvas-stage"]',
    title: 'Interactive target canvas',
    description:
      'Your tour adapts automatically to scrolling, resizing, and viewport edges with smart auto-flip.',
    placement: 'top',
  },
  {
    id: 'publish-action',
    target: '[data-tour="publish-btn"]',
    title: 'Ship with full control',
    description:
      'Export Vanilla JS, React, or JSON config—or download the complete zero-dependency npm package.',
    placement: 'bottom-end',
  },
];

export interface ApiOptionRow {
  category: 'Core Options' | 'Step Options' | 'Theme Tokens' | 'Callbacks & Methods';
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export const API_REFERENCE_ROWS: ApiOptionRow[] = [
  {
    category: 'Core Options',
    name: 'id',
    type: 'string',
    defaultValue: "'default'",
    description: 'Unique tour identifier used for localStorage completion and resume keys.',
  },
  {
    category: 'Core Options',
    name: 'theme',
    type: 'ThemePresetName | Partial<TourTheme>',
    defaultValue: "'spectral'",
    description: 'Select a built-in preset or pass granular color, glow, ring, and arrow overrides.',
  },
  {
    category: 'Core Options',
    name: 'progressStyle',
    type: "'dots' | 'bar' | 'fraction' | 'none'",
    defaultValue: "'dots'",
    description: 'Controls the footer progress indicator displayed opposite the action buttons.',
  },
  {
    category: 'Core Options',
    name: 'defaultPlacement',
    type: 'Placement',
    defaultValue: "'bottom'",
    description: 'Supports auto, center, and top/bottom/left/right with start, center, or end align.',
  },
  {
    category: 'Core Options',
    name: 'offset',
    type: 'number',
    defaultValue: '14',
    description: 'Gap in pixels between the highlighted target spotlight and the popover card.',
  },
  {
    category: 'Core Options',
    name: 'keyboard',
    type: 'boolean',
    defaultValue: 'true',
    description: 'Enables ArrowRight (next), ArrowLeft (back), and Escape (close) shortcuts.',
  },
  {
    category: 'Core Options',
    name: 'overlayClickBehavior',
    type: "'none' | 'close' | 'next'",
    defaultValue: "'close'",
    description: 'Defines what happens when a user clicks outside the popover on the dimmed backdrop.',
  },
  {
    category: 'Core Options',
    name: 'rememberCompletion',
    type: 'boolean',
    defaultValue: 'false',
    description: 'Saves completion state in localStorage so returning users do not re-trigger the tour.',
  },
  {
    category: 'Core Options',
    name: 'persistProgress',
    type: 'boolean',
    defaultValue: 'false',
    description: 'Remembers the active step index so users can resume after refreshing the page.',
  },
  {
    category: 'Core Options',
    name: 'allowInteraction',
    type: 'boolean',
    defaultValue: 'false',
    description: 'Lets users click directly through the spotlight cutout onto the highlighted element.',
  },
  {
    category: 'Core Options',
    name: 'skipMissingTargets',
    type: 'boolean',
    defaultValue: 'false',
    description: 'Automatically skips steps whose target element is not currently mounted in the DOM.',
  },
  {
    category: 'Core Options',
    name: 'trapFocus',
    type: 'boolean',
    defaultValue: 'false',
    description: 'Loops Tab focus strictly inside the active popover dialog for strict accessibility.',
  },
  {
    category: 'Step Options',
    name: 'target',
    type: 'string | HTMLElement | (() => HTMLElement | null) | null',
    defaultValue: 'required',
    description: 'DOM target to highlight. Pass null to render a centered modal-style welcome step.',
  },
  {
    category: 'Step Options',
    name: 'when',
    type: '() => boolean',
    defaultValue: 'undefined',
    description: 'Predicate evaluated when the tour starts to conditionally include or skip steps.',
  },
  {
    category: 'Step Options',
    name: 'requireTargetClick',
    type: 'boolean',
    defaultValue: 'false',
    description: 'Blocks outside clicks, ArrowRight, and forward dots, auto-hides Next, and advances only when the highlighted element is clicked.',
  },
  {
    category: 'Step Options',
    name: 'showNext',
    type: 'boolean',
    defaultValue: 'true (false when requireTargetClick)',
    description: 'Controls visibility of the primary Next/Done button globally or per step.',
  },
  {
    category: 'Step Options',
    name: 'advanceDelay',
    type: 'number',
    defaultValue: '120',
    description: 'Delay in milliseconds before advancing after the user clicks or triggers advanceOn.',
  },
  {
    category: 'Step Options',
    name: 'advanceOn',
    type: '{ selector?: string; event: "click" | "input" | "change" | "submit" }',
    defaultValue: 'undefined',
    description: 'Automatically advances to the next step after the user performs an interaction.',
  },
  {
    category: 'Step Options',
    name: 'media',
    type: '{ type: "image" | "video" | "html"; src?: string; alt?: string; content?: string }',
    defaultValue: 'undefined',
    description: 'Optional visual preview embedded between the title and body description.',
  },
  {
    category: 'Step Options',
    name: 'onBeforeEnter / onBeforeLeave',
    type: '(step, index) => boolean | void | Promise<...>',
    defaultValue: 'undefined',
    description: 'Async guard hooks. Return false to pause or cancel navigation cleanly.',
  },
  {
    category: 'Step Options',
    name: 'highlightRingColor',
    type: 'string',
    defaultValue: 'theme.ringColor',
    description: 'Overrides the glowing spotlight ring color strictly for a single step.',
  },
  {
    category: 'Step Options',
    name: 'glowPreset / glowColors',
    type: 'GlowPresetName | [string, string, string, string]',
    defaultValue: 'theme glow',
    description: 'Per-step override for the 4-stop ambient aurora glow at the bottom of the card.',
  },
  {
    category: 'Theme Tokens',
    name: 'surfaceBg / surfaceBorder',
    type: 'string',
    defaultValue: "'#1e1f22'",
    description: 'Popover card surface background and subtle 1px outer hairline border.',
  },
  {
    category: 'Theme Tokens',
    name: 'ringColor / ringOuterColor',
    type: 'string',
    defaultValue: "'#9b9df9'",
    description: 'Inner crisp target border stroke and soft outer halo glow color.',
  },
  {
    category: 'Theme Tokens',
    name: 'ringPadding / ringRadius / ringPulse',
    type: 'number / number / boolean',
    defaultValue: '4 / 10 / false',
    description: 'Controls snugness, rounded corners, and optional ambient pulse on the spotlight ring.',
  },
  {
    category: 'Theme Tokens',
    name: 'glowEnabled / glowIntensity / glowBlur',
    type: 'boolean / number / number',
    defaultValue: 'true / 0.36 / 28',
    description: 'Tunes the visibility, opacity, and soft gaussian spread of the bottom aurora glow.',
  },
  {
    category: 'Theme Tokens',
    name: 'backdropOpacity / backdropBlur',
    type: 'number / number',
    defaultValue: '0.58 / 0',
    description: 'Adjusts dimmed page overlay darkness and frosted background blur in pixels.',
  },
  {
    category: 'Theme Tokens',
    name: 'arrowEnabled / arrowSize',
    type: 'boolean / number',
    defaultValue: 'true / 10',
    description: 'Shows or resizes the seamless border-matched caret arrow pointing to the target.',
  },
  {
    category: 'Callbacks & Methods',
    name: 'tour.start(stepIndex?)',
    type: 'method',
    defaultValue: '—',
    description: 'Launches the tour at step 0, a saved step, or a specific index.',
  },
  {
    category: 'Callbacks & Methods',
    name: 'tour.next() / prev() / goTo(i)',
    type: 'async method',
    defaultValue: '—',
    description: 'Programmatically navigates steps while awaiting any async lifecycle hooks.',
  },
  {
    category: 'Callbacks & Methods',
    name: 'tour.updateOptions(partial)',
    type: 'method',
    defaultValue: '—',
    description: 'Live-updates theme, glow, labels, controls, or steps even while the popover is open.',
  },
  {
    category: 'Callbacks & Methods',
    name: 'tour.on(event, listener)',
    type: 'method',
    defaultValue: '—',
    description: 'Subscribes to start, stepChange, next, prev, skip, complete, close, or progress.',
  },
  {
    category: 'Callbacks & Methods',
    name: 'tour.reset() / destroy()',
    type: 'method',
    defaultValue: '—',
    description: 'Clears localStorage completion state or tears down all DOM nodes and listeners.',
  },
];

export const API_RECIPES = [
  {
    title: 'Async step validation before moving forward',
    code: `{
  id: 'save-name',
  target: '#project-name-input',
  title: 'Name your workspace',
  description: 'Enter at least 3 characters before continuing.',
  allowInteraction: true,
  onBeforeLeave: async () => {
    const value = document.querySelector('#project-name-input')?.value ?? '';
    return value.trim().length >= 3;
  },
}`,
  },
  {
    title: 'Require clicking Cancel / target button (no Next)',
    code: `{
  id: 'exit-modal',
  target: '#cancel-btn',
  title: 'Exit Modal',
  description: 'You can cancel any time to discard changes and return to the list.',
  requireTargetClick: true,
  advanceDelay: 120,
  showBack: true,
  labels: { back: 'Previous' },
}`,
  },
  {
    title: 'Auto-advance when user clicks the target button',
    code: `{
  id: 'open-settings',
  target: '[data-tour="settings"]',
  title: 'Open preferences',
  description: 'Click the highlighted button to jump straight to the next step.',
  allowInteraction: true,
  advanceOn: { event: 'click' },
}`,
  },
  {
    title: 'Conditional steps for role-based onboarding',
    code: `{
  id: 'admin-billing',
  target: '#billing-link',
  title: 'Manage team billing',
  description: 'Configure seats and invoices for your organization.',
  when: () => currentUser.role === 'admin',
}`,
  },
];
