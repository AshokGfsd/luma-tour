import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canJumpToStep,
  computePopoverPosition,
  computeProgressPercent,
  computeSpotlightRect,
  filterActiveSteps,
  generateJsonConfig,
  generateReactSnippet,
  generateVanillaSnippet,
  getNextIndex,
  getPrevIndex,
  isStepForwardLocked,
  makeRect,
  parsePlacement,
  resolveSide,
  shouldShowNextButton,
} from './position';
import { resolveTheme, THEME_PRESETS, themeToCssVars } from './themes';
import type { TourStep } from './types';

test('parsePlacement parses side and alignment accurately', () => {
  assert.deepEqual(parsePlacement('auto'), { side: 'auto', align: 'center' });
  assert.deepEqual(parsePlacement('center'), { side: 'center', align: 'center' });
  assert.deepEqual(parsePlacement('bottom'), { side: 'bottom', align: 'center' });
  assert.deepEqual(parsePlacement('bottom-end'), { side: 'bottom', align: 'end' });
  assert.deepEqual(parsePlacement('left-start'), { side: 'left', align: 'start' });
});

test('computeSpotlightRect expands target by padding and clamps to viewport', () => {
  const target = makeRect(20, 2, 100, 40);
  const rect = computeSpotlightRect(target, 6, { width: 500, height: 400 });
  assert.equal(rect.top, 14);
  assert.equal(rect.left, 0);
  assert.equal(rect.width, 108);
  assert.equal(rect.height, 52);
});

test('resolveSide flips from bottom to top when target sits near bottom edge', () => {
  const target = makeRect(720, 400, 100, 40);
  const side = resolveSide(
    'bottom',
    target,
    { width: 320, height: 180 },
    { width: 1200, height: 800 },
    14
  );
  assert.equal(side, 'top');
});

test('computePopoverPosition centers cleanly when target is null', () => {
  const pos = computePopoverPosition({
    target: null,
    popoverSize: { width: 320, height: 160 },
    viewport: { width: 1280, height: 800 },
  });
  assert.equal(pos.side, 'center');
  assert.equal(pos.arrowSide, 'none');
  assert.equal(pos.left, 480);
  assert.equal(pos.top, 320);
});

test('computePopoverPosition places popover below target and clamps near right edge', () => {
  const target = makeRect(100, 1140, 80, 36);
  const pos = computePopoverPosition({
    target,
    popoverSize: { width: 332, height: 170 },
    viewport: { width: 1280, height: 800 },
    placement: 'bottom-end',
    offset: 14,
  });
  assert.equal(pos.side, 'bottom');
  assert.equal(pos.arrowSide, 'top');
  assert.equal(pos.top, 150);
  assert.equal(pos.left, 888);
  assert.ok(pos.arrowOffset >= 20 && pos.arrowOffset <= 312);
});

test('filterActiveSteps respects when() predicates and safely ignores throwing ones', () => {
  const steps: TourStep[] = [
    { id: 'a', target: '#a', title: 'A', description: 'a' },
    { id: 'b', target: '#b', title: 'B', description: 'b', when: () => false },
    { id: 'c', target: '#c', title: 'C', description: 'c', when: () => true },
    {
      id: 'd',
      target: '#d',
      title: 'D',
      description: 'd',
      when: () => {
        throw new Error('boom');
      },
    },
  ];
  const active = filterActiveSteps(steps);
  assert.deepEqual(
    active.map((s) => s.id),
    ['a', 'c']
  );
});

test('getNextIndex and getPrevIndex handle boundaries and looping', () => {
  assert.equal(getNextIndex(0, 4, false), 1);
  assert.equal(getNextIndex(3, 4, false), null);
  assert.equal(getNextIndex(3, 4, true), 0);
  assert.equal(getPrevIndex(0, 4, false), null);
  assert.equal(getPrevIndex(0, 4, true), 3);
  assert.equal(getPrevIndex(2, 4, false), 1);
});

test('computeProgressPercent computes rounded progress safely', () => {
  assert.equal(computeProgressPercent(0, 0), 0);
  assert.equal(computeProgressPercent(0, 4), 25);
  assert.equal(computeProgressPercent(1, 4), 50);
  assert.equal(computeProgressPercent(3, 4), 100);
});

test('resolveTheme and themeToCssVars apply custom glow and disable when glowEnabled=false', () => {
  const custom = resolveTheme({ glowEnabled: false, ringColor: '#ff0000' });
  const vars = themeToCssVars(custom);
  assert.equal(vars['--lt-glow-opacity'], '0');
  assert.equal(vars['--lt-ring-color'], '#ff0000');

  const porcelain = resolveTheme('porcelain');
  assert.equal(porcelain.mode, 'light');
  assert.equal(porcelain.surfaceBg, THEME_PRESETS.porcelain.surfaceBg);
});

test('snippet generators produce valid Vanilla, React, and JSON output', () => {
  const config = {
    theme: resolveTheme('spectral'),
    options: {
      id: 'demo-tour',
      progressStyle: 'dots' as const,
      showClose: true,
      showBack: false,
      showSkip: false,
      showTitle: true,
      showProgress: true,
      defaultPlacement: 'bottom' as const,
      offset: 14,
      keyboard: true,
      overlayClickBehavior: 'close' as const,
      loop: false,
      smoothScroll: true,
      allowInteraction: false,
      rememberCompletion: true,
      labels: { next: 'Next', back: 'Back', skip: 'Skip', done: 'Done' },
    },
    steps: [{ id: 's1', target: '#edit', title: 'Edit', description: 'Click Edit' }],
  };

  const vanilla = generateVanillaSnippet(config);
  assert.ok(vanilla.includes("import { createTour } from 'luma-tour';"));
  assert.ok(vanilla.includes("id: 'demo-tour'"));

  const react = generateReactSnippet(config);
  assert.ok(react.includes("import { TourProvider, useTour } from 'luma-tour/react';"));
  assert.ok(react.includes('progressStyle="dots"'));

  const parsed = JSON.parse(generateJsonConfig(config));
  assert.equal(parsed.id, 'demo-tour');
  assert.equal(parsed.steps.length, 1);
});

test('isStepForwardLocked returns true only when requireTargetClick is true', () => {
  assert.equal(isStepForwardLocked(null), false);
  assert.equal(isStepForwardLocked(undefined), false);
  assert.equal(isStepForwardLocked({}), false);
  assert.equal(isStepForwardLocked({ requireTargetClick: false }), false);
  assert.equal(isStepForwardLocked({ requireTargetClick: true }), true);
});

test('shouldShowNextButton respects explicit showNext and hides by default when requireTargetClick is true', () => {
  assert.equal(shouldShowNextButton({}, true), true);
  assert.equal(shouldShowNextButton({}, false), false);
  assert.equal(shouldShowNextButton({ showNext: false }, true), false);
  assert.equal(shouldShowNextButton({ showNext: true }, false), true);
  assert.equal(shouldShowNextButton({ requireTargetClick: true }, true), false);
  assert.equal(shouldShowNextButton({ requireTargetClick: true, showNext: true }, false), true);
  assert.equal(shouldShowNextButton({ requireTargetClick: false }, true), true);
});

test('canJumpToStep blocks forward jumps on locked steps while allowing backward navigation', () => {
  assert.equal(canJumpToStep(1, 1, {}), false);
  assert.equal(canJumpToStep(1, 2, {}), true);
  assert.equal(canJumpToStep(1, 0, {}), true);
  assert.equal(canJumpToStep(1, 2, { requireTargetClick: true }), false);
  assert.equal(canJumpToStep(1, 0, { requireTargetClick: true }), true);
  assert.equal(canJumpToStep(1, 1, { requireTargetClick: true }), false);
});

