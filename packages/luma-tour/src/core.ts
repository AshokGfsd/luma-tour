import {
  canJumpToStep,
  computePopoverPosition,
  computeProgressPercent,
  computeSpotlightRect,
  filterActiveSteps,
  getNextIndex,
  getPrevIndex,
  isStepForwardLocked,
  makeRect,
  shouldShowNextButton,
} from './position';
import {
  getSavedTourStep,
  isTourCompleted,
  markTourCompleted,
  resetTourCompletion,
  saveTourStep,
} from './storage';
import { injectStyles } from './styles';
import { GLOW_PRESETS, resolveTheme, themeToCssVars } from './themes';
import type {
  RectBox,
  ThemePresetName,
  TourEventListener,
  TourEventMap,
  TourEventName,
  TourLabels,
  TourOptions,
  TourStep,
  TourTarget,
  TourTheme,
} from './types';

const DEFAULT_LABELS: TourLabels = {
  next: 'Next',
  back: 'Back',
  skip: 'Skip',
  done: 'Done',
  closeAria: 'Close tour',
  stepOf: (current, total) => `${current} / ${total}`,
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function resolveTargetElement(target: TourTarget): HTMLElement | null {
  if (!target) return null;
  if (typeof target === 'string') {
    return document.querySelector<HTMLElement>(target);
  }
  if (typeof target === 'function') {
    return target();
  }
  return target;
}

function getBorderRadiusNumber(el: HTMLElement): number {
  try {
    const computed = window.getComputedStyle(el);
    const raw = parseFloat(computed.borderTopLeftRadius);
    return Number.isFinite(raw) ? raw : 8;
  } catch {
    return 8;
  }
}

export class LumaTour {
  private options: TourOptions;
  private theme: TourTheme;
  private labels: TourLabels;
  private activeSteps: TourStep[] = [];
  private currentIndex = -1;
  private running = false;
  private navigating = false;
  private maskId: string;

  private rootEl: HTMLDivElement | null = null;
  private backdropEl: HTMLDivElement | null = null;
  private shieldEls: HTMLDivElement[] = [];
  private svgMaskRect: SVGRectElement | null = null;
  private svgCutoutRect: SVGRectElement | null = null;
  private svgBgRect: SVGRectElement | null = null;
  private ringEl: HTMLDivElement | null = null;
  private popoverEl: HTMLDivElement | null = null;
  private arrowEl: HTMLDivElement | null = null;

  private previousActiveEl: HTMLElement | null = null;
  private currentTargetEl: HTMLElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private autoStartTimer: number | null = null;
  private advanceCleanup: (() => void) | null = null;
  private listeners = new Map<TourEventName, Set<(payload: never) => void>>();

  constructor(options: TourOptions) {
    this.options = {
      id: 'default',
      initialStep: 0,
      progressStyle: 'dots',
      showClose: true,
      showBack: false,
      showSkip: false,
      showNext: true,
      showTitle: true,
      showProgress: true,
      defaultPlacement: 'bottom',
      offset: 14,
      keyboard: true,
      overlayClickBehavior: 'close',
      loop: false,
      smoothScroll: true,
      scrollOffset: 96,
      allowInteraction: false,
      rememberCompletion: false,
      persistProgress: false,
      zIndex: 9990,
      trapFocus: false,
      animationDuration: 240,
      ariaLabel: 'Product tour',
      skipMissingTargets: false,
      ...options,
    };
    this.theme = resolveTheme(options.theme);
    this.labels = { ...DEFAULT_LABELS, ...options.labels };
    this.maskId = `lt-mask-${Math.random().toString(36).slice(2, 9)}`;

    if (typeof window !== 'undefined' && this.options.autoStartDelay && this.options.autoStartDelay > 0) {
      this.autoStartTimer = window.setTimeout(() => {
        if (!this.isCompleted()) {
          this.start();
        }
      }, this.options.autoStartDelay);
    }
  }

  public on<K extends TourEventName>(event: K, listener: TourEventListener<K>): () => void {
    let bucket = this.listeners.get(event);
    if (!bucket) {
      bucket = new Set();
      this.listeners.set(event, bucket);
    }
    bucket.add(listener as (payload: never) => void);
    return () => this.off(event, listener);
  }

  public off<K extends TourEventName>(event: K, listener: TourEventListener<K>): void {
    const bucket = this.listeners.get(event);
    if (!bucket) return;
    bucket.delete(listener as (payload: never) => void);
  }

  private emit<K extends TourEventName>(event: K, payload: TourEventMap[K]): void {
    const bucket = this.listeners.get(event);
    if (!bucket) return;
    for (const listener of bucket) {
      listener(payload as never);
    }
  }

  public isActive(): boolean {
    return this.running;
  }

  public getCurrentStep(): TourStep | null {
    return this.activeSteps[this.currentIndex] ?? null;
  }

  public getCurrentIndex(): number {
    return this.currentIndex;
  }

  public getTotalSteps(): number {
    return this.activeSteps.length;
  }

  public isCompleted(): boolean {
    return isTourCompleted(this.options.id ?? 'default', this.options.storageKey);
  }

  public reset(): void {
    resetTourCompletion(this.options.id ?? 'default', this.options.storageKey);
  }

  public start(stepIndex?: number): void {
    if (typeof document === 'undefined') return;
    if (this.options.rememberCompletion && this.isCompleted() && stepIndex === undefined) {
      return;
    }

    injectStyles();
    this.activeSteps = filterActiveSteps(this.options.steps);
    if (this.activeSteps.length === 0) return;

    if (!this.running) {
      this.previousActiveEl = document.activeElement as HTMLElement | null;
      this.mountElements();
      this.bindGlobalListeners();
      this.running = true;
    }

    let startIdx = stepIndex;
    if (startIdx === undefined && this.options.persistProgress) {
      const saved = getSavedTourStep(this.options.id ?? 'default', this.options.storageKey);
      if (saved !== null && saved < this.activeSteps.length) {
        startIdx = saved;
      }
    }
    if (startIdx === undefined) {
      startIdx = this.options.initialStep ?? 0;
    }
    const clampedIdx = Math.max(0, Math.min(startIdx, this.activeSteps.length - 1));

    this.goTo(clampedIdx, 'jump', true);
  }

  public async next(): Promise<void> {
    if (!this.running || this.navigating) return;
    const nextIdx = getNextIndex(this.currentIndex, this.activeSteps.length, this.options.loop);
    if (nextIdx === null) {
      await this.complete();
      return;
    }
    const current = this.getCurrentStep();
    if (current) {
      this.options.onNext?.(current, this.currentIndex);
      this.emit('next', { step: current, index: this.currentIndex });
    }
    await this.goTo(nextIdx, 'next');
  }

  public async prev(): Promise<void> {
    if (!this.running || this.navigating) return;
    const prevIdx = getPrevIndex(this.currentIndex, this.activeSteps.length, this.options.loop);
    if (prevIdx === null) return;
    const current = this.getCurrentStep();
    if (current) {
      this.options.onPrev?.(current, this.currentIndex);
      this.emit('prev', { step: current, index: this.currentIndex });
    }
    await this.goTo(prevIdx, 'prev');
  }

  public async goTo(
    index: number,
    direction: 'next' | 'prev' | 'jump' = 'jump',
    isStart = false
  ): Promise<void> {
    if (!this.running || this.navigating) return;
    if (index < 0 || index >= this.activeSteps.length) return;

    this.navigating = true;
    try {
      const prevStep = this.getCurrentStep();
      const prevIndex = this.currentIndex;

      if (!isStart && prevStep?.onBeforeLeave) {
        const result = await prevStep.onBeforeLeave(prevStep, prevIndex);
        if (result === false) return;
      }

      let targetIndex = index;
      let nextStep = this.activeSteps[targetIndex];
      let targetEl = resolveTargetElement(nextStep.target);

      // Optional auto-skip when targets are missing from DOM
      if (!targetEl && nextStep.target !== null && this.options.skipMissingTargets) {
        this.options.onTargetMissing?.(nextStep, targetIndex);
        this.emit('targetMissing', { step: nextStep, index: targetIndex });
        const delta = direction === 'prev' ? -1 : 1;
        while (targetIndex + delta >= 0 && targetIndex + delta < this.activeSteps.length) {
          targetIndex += delta;
          nextStep = this.activeSteps[targetIndex];
          targetEl = resolveTargetElement(nextStep.target);
          if (targetEl || nextStep.target === null) break;
        }
      }

      if (nextStep.onBeforeEnter) {
        const result = await nextStep.onBeforeEnter(nextStep, targetIndex);
        if (result === false) return;
      }

      if (!isStart && prevStep) {
        prevStep.onLeave?.(prevStep, prevIndex);
      }

      this.cleanupAdvanceListener();
      this.currentIndex = targetIndex;
      this.currentTargetEl = targetEl;

      if (!targetEl && nextStep.target !== null) {
        this.options.onTargetMissing?.(nextStep, targetIndex);
        this.emit('targetMissing', { step: nextStep, index: targetIndex });
      }

      const shouldScroll = nextStep.scrollToTarget ?? this.options.smoothScroll;
      if (targetEl && shouldScroll) {
        this.scrollTargetIntoView(targetEl, nextStep.scrollBehavior ?? 'smooth');
      }

      if (this.options.persistProgress) {
        saveTourStep(this.options.id ?? 'default', targetIndex, this.options.storageKey);
      }

      this.applyThemeVars(nextStep);
      this.renderPopoverContent(nextStep, targetIndex);
      this.bindAdvanceListener(nextStep, targetEl);
      this.observeTarget(targetEl);
      this.schedulePositionUpdate();

      // Re-position shortly after smooth scroll settles
      if (targetEl && shouldScroll) {
        window.setTimeout(() => this.schedulePositionUpdate(), 260);
        window.setTimeout(() => this.schedulePositionUpdate(), 520);
      }

      const percent = computeProgressPercent(targetIndex, this.activeSteps.length);
      this.options.onProgressChange?.(percent, targetIndex, this.activeSteps.length);
      this.emit('progress', { percent, index: targetIndex, total: this.activeSteps.length });

      if (isStart) {
        this.options.onStart?.(nextStep, targetIndex);
        this.emit('start', { step: nextStep, index: targetIndex });
      }
      this.options.onStepChange?.(nextStep, targetIndex, direction);
      this.emit('stepChange', { step: nextStep, index: targetIndex, direction });
      nextStep.onEnter?.(nextStep, targetIndex);

      if (this.popoverEl) {
        this.popoverEl.focus({ preventScroll: true });
      }
    } finally {
      this.navigating = false;
    }
  }

  public async skip(): Promise<void> {
    if (!this.running) return;
    const step = this.getCurrentStep();
    if (step) {
      this.options.onSkip?.(step, this.currentIndex);
      this.emit('skip', { step, index: this.currentIndex });
    }
    this.close('skip');
  }

  public async complete(): Promise<void> {
    if (!this.running) return;
    const lastStep = this.getCurrentStep();
    if (lastStep?.onBeforeLeave) {
      const result = await lastStep.onBeforeLeave(lastStep, this.currentIndex);
      if (result === false) return;
    }
    if (lastStep) {
      lastStep.onLeave?.(lastStep, this.currentIndex);
    }
    if (this.options.rememberCompletion) {
      markTourCompleted(this.options.id ?? 'default', this.options.storageKey);
    }
    this.options.onComplete?.(lastStep);
    this.emit('complete', { lastStep });
    this.close('complete');
  }

  public close(reason: 'close' | 'escape' | 'overlay' | 'complete' | 'skip' = 'close'): void {
    if (!this.running) return;
    const step = this.getCurrentStep();
    const index = this.currentIndex;

    this.cleanupAdvanceListener();
    this.unbindGlobalListeners();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.rootEl?.remove();
    this.rootEl = null;
    this.backdropEl = null;
    this.shieldEls = [];
    this.svgMaskRect = null;
    this.svgCutoutRect = null;
    this.svgBgRect = null;
    this.ringEl = null;
    this.popoverEl = null;
    this.arrowEl = null;

    this.running = false;
    this.currentTargetEl = null;

    if (this.previousActiveEl && typeof this.previousActiveEl.focus === 'function') {
      this.previousActiveEl.focus({ preventScroll: true });
    }
    this.previousActiveEl = null;

    this.options.onClose?.(step, index, reason);
    this.emit('close', { step, index, reason });
  }

  public setTheme(theme: ThemePresetName | Partial<TourTheme>): void {
    this.theme = resolveTheme(theme);
    if (this.running) {
      const step = this.getCurrentStep();
      this.applyThemeVars(step ?? undefined);
      if (step) {
        this.renderPopoverContent(step, this.currentIndex);
      }
      this.schedulePositionUpdate();
    }
  }

  public setSteps(steps: TourStep[]): void {
    this.options.steps = steps;
    if (this.running) {
      this.activeSteps = filterActiveSteps(steps);
      if (this.activeSteps.length === 0) {
        this.close('close');
        return;
      }
      const nextIdx = Math.min(Math.max(0, this.currentIndex), this.activeSteps.length - 1);
      this.goTo(nextIdx, 'jump');
    }
  }

  public updateOptions(partial: Partial<TourOptions>): void {
    this.options = { ...this.options, ...partial };
    if (partial.theme) {
      this.theme = resolveTheme(partial.theme);
    }
    if (partial.labels) {
      this.labels = { ...this.labels, ...partial.labels };
    }
    if (this.running) {
      if (partial.steps) {
        this.activeSteps = filterActiveSteps(partial.steps);
      }
      if (this.rootEl) {
        this.rootEl.style.zIndex = String(this.options.zIndex ?? 9990);
      }
      const step = this.getCurrentStep();
      if (step) {
        this.applyThemeVars(step);
        this.renderPopoverContent(step, this.currentIndex);
        this.schedulePositionUpdate();
      }
    }
  }

  public refresh(): void {
    if (!this.running) return;
    this.schedulePositionUpdate();
  }

  public destroy(): void {
    if (this.autoStartTimer !== null) {
      window.clearTimeout(this.autoStartTimer);
      this.autoStartTimer = null;
    }
    this.close('close');
    this.listeners.clear();
  }

  private mountElements(): void {
    const root = document.createElement('div');
    root.className = 'lt-root';
    root.dataset.lumaTourId = this.options.id ?? 'default';
    root.style.zIndex = String(this.options.zIndex ?? 9990);

    // Backdrop with SVG cutout mask so target remains crisp & optionally interactive
    const backdrop = document.createElement('div');
    backdrop.className = 'lt-backdrop';

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'lt-backdrop-svg');
    svg.setAttribute('preserveAspectRatio', 'none');

    const defs = document.createElementNS(SVG_NS, 'defs');
    const mask = document.createElementNS(SVG_NS, 'mask');
    mask.setAttribute('id', this.maskId);

    const maskWhite = document.createElementNS(SVG_NS, 'rect');
    maskWhite.setAttribute('x', '0');
    maskWhite.setAttribute('y', '0');
    maskWhite.setAttribute('width', '100%');
    maskWhite.setAttribute('height', '100%');
    maskWhite.setAttribute('fill', '#ffffff');

    const cutout = document.createElementNS(SVG_NS, 'rect');
    cutout.setAttribute('x', '0');
    cutout.setAttribute('y', '0');
    cutout.setAttribute('width', '0');
    cutout.setAttribute('height', '0');
    cutout.setAttribute('rx', '10');
    cutout.setAttribute('ry', '10');
    cutout.setAttribute('fill', '#000000');

    mask.appendChild(maskWhite);
    mask.appendChild(cutout);
    defs.appendChild(mask);

    const bgRect = document.createElementNS(SVG_NS, 'rect');
    bgRect.setAttribute('x', '0');
    bgRect.setAttribute('y', '0');
    bgRect.setAttribute('width', '100%');
    bgRect.setAttribute('height', '100%');
    bgRect.setAttribute('mask', `url(#${this.maskId})`);

    svg.appendChild(defs);
    svg.appendChild(bgRect);
    backdrop.appendChild(svg);

    backdrop.addEventListener('click', (event) => {
      const behavior = this.options.overlayClickBehavior ?? 'close';
      if (behavior === 'none') return;
      if (event.target === svg || event.target === bgRect || event.target === backdrop) {
        if (behavior === 'close') {
          this.close('overlay');
        } else if (behavior === 'next' && !isStepForwardLocked(this.getCurrentStep())) {
          void this.next();
        }
      }
    });

    // Invisible 4-panel shield used during requireTargetClick so clicks outside the cutout are blocked
    // while clicks inside the rounded spotlight hole hit the real target button directly.
    const shields: HTMLDivElement[] = [];
    for (let i = 0; i < 4; i += 1) {
      const panel = document.createElement('div');
      panel.className = 'lt-shield';
      panel.style.display = 'none';
      panel.addEventListener('click', (event) => {
        event.stopPropagation();
        event.preventDefault();
        if (this.options.overlayClickBehavior === 'close' && !isStepForwardLocked(this.getCurrentStep())) {
          this.close('overlay');
        }
      });
      shields.push(panel);
    }

    const ring = document.createElement('div');
    ring.className = 'lt-ring';

    const popover = document.createElement('div');
    popover.className = 'lt-popover';
    popover.setAttribute('role', 'dialog');
    popover.setAttribute('aria-modal', 'false');
    popover.setAttribute('aria-label', this.options.ariaLabel ?? 'Product tour');
    popover.setAttribute('tabindex', '-1');

    const arrow = document.createElement('div');
    arrow.className = 'lt-arrow';
    popover.appendChild(arrow);

    root.appendChild(backdrop);
    for (const panel of shields) {
      root.appendChild(panel);
    }
    root.appendChild(ring);
    root.appendChild(popover);
    document.body.appendChild(root);

    this.rootEl = root;
    this.backdropEl = backdrop;
    this.shieldEls = shields;
    this.svgMaskRect = maskWhite;
    this.svgCutoutRect = cutout;
    this.svgBgRect = bgRect;
    this.ringEl = ring;
    this.popoverEl = popover;
    this.arrowEl = arrow;
  }

  private applyThemeVars(step?: TourStep): void {
    if (!this.rootEl) return;
    const merged: TourTheme = {
      ...this.theme,
      glowColors: [...this.theme.glowColors] as [string, string, string, string],
    };
    if (step?.highlightRingColor) {
      merged.ringColor = step.highlightRingColor;
    }
    if (step?.glowPreset) {
      merged.glowPreset = step.glowPreset;
      merged.glowEnabled = step.glowPreset !== 'none';
      merged.glowColors = [...GLOW_PRESETS[step.glowPreset]] as [string, string, string, string];
    }
    if (step?.glowColors) {
      merged.glowColors = [...step.glowColors] as [string, string, string, string];
      merged.glowEnabled = true;
    }

    const vars = themeToCssVars(merged);
    for (const [key, value] of Object.entries(vars)) {
      this.rootEl.style.setProperty(key, value);
    }
    this.rootEl.style.setProperty('--lt-duration', `${this.options.animationDuration ?? 240}ms`);

    if (this.svgBgRect) {
      this.svgBgRect.setAttribute('fill', merged.backdropColor);
      this.svgBgRect.setAttribute('fill-opacity', String(merged.backdropOpacity));
    }

    if (this.ringEl) {
      this.ringEl.classList.toggle('lt-ring--glow', merged.ringGlow);
      this.ringEl.classList.toggle('lt-ring--pulse', merged.ringPulse);
    }
  }

  private renderPopoverContent(step: TourStep, index: number): void {
    if (!this.popoverEl || !this.arrowEl) return;

    const existingInner = this.popoverEl.querySelector('.lt-popover-inner');
    if (existingInner) {
      existingInner.remove();
    }

    const inner = document.createElement('div');
    inner.className = 'lt-popover-inner';

    const glowEnabled = step.glowPreset === 'none' ? false : this.theme.glowEnabled;
    if (glowEnabled) {
      const glowLayer = document.createElement('div');
      glowLayer.className = 'lt-glow-layer';
      glowLayer.setAttribute('aria-hidden', 'true');
      for (let i = 1; i <= 4; i += 1) {
        const orb = document.createElement('span');
        orb.className = `lt-glow-orb lt-glow-orb--${i}`;
        glowLayer.appendChild(orb);
      }
      inner.appendChild(glowLayer);
    }

    const content = document.createElement('div');
    content.className = 'lt-content';

    const showTitle = this.options.showTitle !== false;
    const showClose = step.showClose ?? this.options.showClose !== false;

    if (showTitle || showClose) {
      const header = document.createElement('div');
      header.className = 'lt-header';

      if (showTitle) {
        const title = document.createElement('h3');
        title.className = 'lt-title';
        title.id = `${this.maskId}-title`;
        title.textContent = step.title;
        header.appendChild(title);
        this.popoverEl.setAttribute('aria-labelledby', title.id);
      }

      if (showClose) {
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'lt-close';
        closeBtn.setAttribute('aria-label', this.labels.closeAria);
        closeBtn.innerHTML =
          '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3.5 3.5l8 8M11.5 3.5l-8 8"/></svg>';
        closeBtn.addEventListener('click', () => this.close('close'));
        header.appendChild(closeBtn);
      }

      content.appendChild(header);
    }

    if (step.media) {
      const mediaWrap = document.createElement('div');
      mediaWrap.className = 'lt-media';
      if (step.media.type === 'image' && step.media.src) {
        const img = document.createElement('img');
        img.src = step.media.src;
        img.alt = step.media.alt ?? step.title;
        img.referrerPolicy = 'no-referrer';
        if (step.media.height) img.style.height = `${step.media.height}px`;
        mediaWrap.appendChild(img);
      } else if (step.media.type === 'video' && step.media.src) {
        const video = document.createElement('video');
        video.src = step.media.src;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        if (step.media.height) video.style.height = `${step.media.height}px`;
        mediaWrap.appendChild(video);
      } else if (step.media.type === 'html' && step.media.content) {
        mediaWrap.innerHTML = step.media.content;
      }
      content.appendChild(mediaWrap);
    }

    const desc = document.createElement('p');
    desc.className = 'lt-description';
    desc.id = `${this.maskId}-desc`;
    if (step.allowHtml) {
      desc.innerHTML = step.description;
    } else {
      desc.textContent = step.description;
    }
    this.popoverEl.setAttribute('aria-describedby', desc.id);
    content.appendChild(desc);

    const footer = document.createElement('div');
    footer.className = 'lt-footer';

    // Progress Indicator
    const progressWrap = document.createElement('div');
    progressWrap.className = 'lt-progress';

    const showProgress = step.showProgress ?? this.options.showProgress !== false;
    const progressStyle = this.options.progressStyle ?? 'dots';
    const total = this.activeSteps.length;

    if (showProgress && progressStyle !== 'none' && total > 0) {
      if (progressStyle === 'dots') {
        const dots = document.createElement('div');
        dots.className = 'lt-dots';
        dots.setAttribute('role', 'tablist');
        dots.setAttribute('aria-label', 'Tour progress');
        for (let i = 0; i < total; i += 1) {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = `lt-dot${i === index ? ' lt-dot--active' : ''}`;
          const lockedForward = isStepForwardLocked(step) && i > index;
          if (lockedForward) {
            dot.disabled = true;
          }
          dot.setAttribute('aria-label', `Go to step ${i + 1} of ${total}`);
          dot.setAttribute('aria-current', i === index ? 'step' : 'false');
          dot.addEventListener('click', () => {
            if (canJumpToStep(this.currentIndex, i, step)) {
              void this.goTo(i, i > this.currentIndex ? 'next' : 'prev');
            }
          });
          dots.appendChild(dot);
        }
        progressWrap.appendChild(dots);
      } else if (progressStyle === 'bar') {
        const track = document.createElement('div');
        track.className = 'lt-bar-track';
        const fill = document.createElement('div');
        fill.className = 'lt-bar-fill';
        fill.style.width = `${computeProgressPercent(index, total)}%`;
        track.appendChild(fill);
        progressWrap.appendChild(track);
      } else if (progressStyle === 'fraction') {
        const frac = document.createElement('span');
        frac.className = 'lt-fraction';
        frac.textContent = this.labels.stepOf(index + 1, total);
        progressWrap.appendChild(frac);
      }
    }
    footer.appendChild(progressWrap);

    // Actions
    const actions = document.createElement('div');
    actions.className = 'lt-actions';

    const isLast = index === total - 1 && !this.options.loop;
    const isFirst = index === 0 && !this.options.loop;
    const showSkip = step.showSkip ?? this.options.showSkip === true;
    const showBack = step.showBack ?? this.options.showBack === true;

    if (showSkip && !isLast) {
      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'lt-btn lt-btn--skip';
      skipBtn.textContent = step.skipLabel ?? this.labels.skip;
      skipBtn.addEventListener('click', () => void this.skip());
      actions.appendChild(skipBtn);
    }

    if (showBack && !isFirst) {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'lt-btn lt-btn--secondary';
      backBtn.textContent = step.prevLabel ?? this.labels.back;
      backBtn.addEventListener('click', () => void this.prev());
      actions.appendChild(backBtn);
    }

    if (shouldShowNextButton(step, this.options.showNext !== false)) {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'lt-btn lt-btn--primary';
      nextBtn.textContent = isLast
        ? (step.doneLabel ?? this.labels.done)
        : (step.nextLabel ?? this.labels.next);
      nextBtn.addEventListener('click', () => void this.next());
      actions.appendChild(nextBtn);
    }

    footer.appendChild(actions);
    content.appendChild(footer);
    inner.appendChild(content);
    this.popoverEl.appendChild(inner);
  }

  private schedulePositionUpdate(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.updatePositions();
    });
  }

  private updatePositions(): void {
    if (!this.running || !this.popoverEl || !this.ringEl || !this.arrowEl || !this.backdropEl) {
      return;
    }

    const step = this.getCurrentStep();
    if (!step) return;

    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
    };

    const targetEl = this.currentTargetEl && document.body.contains(this.currentTargetEl)
      ? this.currentTargetEl
      : resolveTargetElement(step.target);
    this.currentTargetEl = targetEl;

    const hideOverlay = step.disableOverlay === true;
    this.backdropEl.style.opacity = hideOverlay ? '0' : '1';
    const requireClick = step.requireTargetClick === true;
    const allowInteract =
      requireClick || (step.allowInteraction ?? this.options.allowInteraction ?? false);
    this.backdropEl.style.pointerEvents = hideOverlay || allowInteract ? 'none' : 'auto';

    let spotlight: RectBox | null = null;

    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      const targetRect = makeRect(rect.top, rect.left, rect.width, rect.height);
      const padding = step.padding ?? this.theme.ringPadding;
      spotlight = computeSpotlightRect(targetRect, padding, viewport);

      const baseRadius = getBorderRadiusNumber(targetEl);
      const radius = step.radius ?? Math.min(999, Math.max(this.theme.ringRadius, baseRadius + 2));

      this.ringEl.style.opacity = '1';
      this.ringEl.style.width = `${spotlight.width}px`;
      this.ringEl.style.height = `${spotlight.height}px`;
      this.ringEl.style.transform = `translate3d(${spotlight.left}px, ${spotlight.top}px, 0)`;
      this.ringEl.style.borderRadius = `${radius}px`;

      if (this.svgCutoutRect && this.svgMaskRect) {
        this.svgCutoutRect.setAttribute('x', String(spotlight.left));
        this.svgCutoutRect.setAttribute('y', String(spotlight.top));
        this.svgCutoutRect.setAttribute('width', String(spotlight.width));
        this.svgCutoutRect.setAttribute('height', String(spotlight.height));
        this.svgCutoutRect.setAttribute('rx', String(radius));
        this.svgCutoutRect.setAttribute('ry', String(radius));
      }

      // When requireTargetClick is active, surround the target hole with 4 blocking panels
      // so ONLY the highlighted target button can be clicked.
      this.updateShieldPanels(requireClick && !hideOverlay ? spotlight : null, viewport);
    } else {
      this.ringEl.style.opacity = '0';
      if (this.svgCutoutRect) {
        this.svgCutoutRect.setAttribute('width', '0');
        this.svgCutoutRect.setAttribute('height', '0');
      }
      this.updateShieldPanels(null, viewport);
    }

    const popoverRect = this.popoverEl.getBoundingClientRect();
    const pos = computePopoverPosition({
      target: spotlight,
      popoverSize: {
        width: popoverRect.width || this.theme.popoverWidth,
        height: popoverRect.height || 180,
      },
      viewport,
      placement: step.placement ?? this.options.defaultPlacement ?? 'bottom',
      offset: step.offset ?? this.options.offset ?? 14,
      margin: 12,
      arrowSize: this.theme.arrowSize,
    });

    this.popoverEl.style.transform = `translate3d(${pos.left}px, ${pos.top}px, 0)`;
    this.popoverEl.dataset.side = pos.side;

    if (this.theme.arrowEnabled && pos.arrowSide !== 'none' && spotlight) {
      this.arrowEl.style.display = 'block';
      this.arrowEl.className = `lt-arrow lt-arrow--${pos.arrowSide}`;
      this.arrowEl.style.left = '';
      this.arrowEl.style.top = '';
      if (pos.arrowSide === 'top' || pos.arrowSide === 'bottom') {
        this.arrowEl.style.left = `${pos.arrowOffset}px`;
      } else {
        this.arrowEl.style.top = `${pos.arrowOffset}px`;
      }
    } else {
      this.arrowEl.style.display = 'none';
    }
  }

  private scrollTargetIntoView(target: HTMLElement, behavior: ScrollBehavior): void {
    const rect = target.getBoundingClientRect();
    const offset = this.options.scrollOffset ?? 96;
    const isVisible =
      rect.top >= offset &&
      rect.bottom <= window.innerHeight - offset &&
      rect.left >= 0 &&
      rect.right <= window.innerWidth;
    if (!isVisible) {
      target.scrollIntoView({ behavior, block: 'center', inline: 'nearest' });
    }
  }

  private updateShieldPanels(hole: RectBox | null, viewport: { width: number; height: number }): void {
    if (this.shieldEls.length !== 4) return;
    if (!hole) {
      for (const panel of this.shieldEls) {
        panel.style.display = 'none';
      }
      return;
    }

    const top = Math.max(0, hole.top);
    const left = Math.max(0, hole.left);
    const right = Math.min(viewport.width, hole.right);
    const bottom = Math.min(viewport.height, hole.bottom);

    const rects = [
      { top: 0, left: 0, width: viewport.width, height: top },
      { top: bottom, left: 0, width: viewport.width, height: Math.max(0, viewport.height - bottom) },
      { top, left: 0, width: left, height: Math.max(0, bottom - top) },
      { top, left: right, width: Math.max(0, viewport.width - right), height: Math.max(0, bottom - top) },
    ];

    rects.forEach((r, idx) => {
      const panel = this.shieldEls[idx];
      panel.style.display = r.width > 0 && r.height > 0 ? 'block' : 'none';
      panel.style.top = `${r.top}px`;
      panel.style.left = `${r.left}px`;
      panel.style.width = `${r.width}px`;
      panel.style.height = `${r.height}px`;
    });
  }

  private bindAdvanceListener(step: TourStep, targetEl: HTMLElement | null): void {
    const advanceConfig = step.advanceOn ?? (step.requireTargetClick ? { event: 'click' as const } : undefined);
    if (!advanceConfig) return;
    const listenEl = advanceConfig.selector
      ? document.querySelector<HTMLElement>(advanceConfig.selector)
      : targetEl;
    if (!listenEl) return;

    const delay = step.advanceDelay ?? 120;
    let timerId: number | null = null;
    const handler = () => {
      timerId = window.setTimeout(() => {
        timerId = null;
        if (this.running && this.getCurrentStep() === step) {
          void this.next();
        }
      }, delay);
    };
    listenEl.addEventListener(advanceConfig.event, handler, { once: true });
    this.advanceCleanup = () => {
      listenEl.removeEventListener(advanceConfig.event, handler);
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };
  }

  private cleanupAdvanceListener(): void {
    this.advanceCleanup?.();
    this.advanceCleanup = null;
  }

  private observeTarget(targetEl: HTMLElement | null): void {
    this.resizeObserver?.disconnect();
    if (!targetEl || typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => this.schedulePositionUpdate());
    this.resizeObserver.observe(targetEl);
  }

  private handleResize = (): void => this.schedulePositionUpdate();
  private handleScroll = (): void => this.schedulePositionUpdate();

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (!this.running || !this.options.keyboard) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close('escape');
    } else if (event.key === 'ArrowRight') {
      if (isStepForwardLocked(this.getCurrentStep())) return;
      event.preventDefault();
      void this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      void this.prev();
    } else if (event.key === 'Tab' && this.options.trapFocus && this.popoverEl) {
      const focusable = Array.from(
        this.popoverEl.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  private bindGlobalListeners(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    window.addEventListener('scroll', this.handleScroll, { passive: true, capture: true });
    window.addEventListener('keydown', this.handleKeyDown);
  }

  private unbindGlobalListeners(): void {
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('scroll', this.handleScroll, { capture: true });
    window.removeEventListener('keydown', this.handleKeyDown);
  }
}

export function createTour(options: TourOptions): LumaTour {
  return new LumaTour(options);
}
