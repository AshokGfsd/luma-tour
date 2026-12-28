# luma-tour

**Live Demo:** [https://ashokgfsd.github.io/luma-tour/](https://ashokgfsd.github.io/luma-tour/)

A lightweight, zero-dependency product tour and onboarding library featuring dark glass popovers, customizable ambient spectral glow, crisp spotlight target rings, smart auto-flip positioning, React bindings, and full accessibility.

## Features

- **Signature Ambient Glow & Spotlight Rings**: Built-in `spectral`, `oceanic`, `ember`, `monochrome`, `solaris`, and `porcelain` (light) presets with full control over 4-stop glow colors, intensity, blur, ring stroke, halo glow, pulse animation, and corner radius.
- **Zero-Dependency Core + React Bindings**: Works with Vanilla JS/TS, Vue, Svelte, Angular, or React 18/19 (`luma-tour/react`).
- **Smart Positioning Engine**: 12 placements (`top`, `bottom`, `left`, `right` with `start`/`center`/`end`), `auto` flip collision detection, centered modal steps (`target: null`), dynamic caret arrow offset, and viewport clamping.
- **Full Tour Lifecycle**: Async `onBeforeEnter` / `onBeforeLeave` guards, dynamic `when()` step filtering, `advanceOn` event triggers (click/input/change), `ResizeObserver` tracking, and `localStorage` completion/resume persistence.
- **Accessible by Default**: `role="dialog"`, ARIA labels, keyboard navigation (`ArrowRight`, `ArrowLeft`, `Escape`), focus restoration, optional focus trapping, and `prefers-reduced-motion` support.
- **Live Updates**: Call `tour.updateOptions()`, `tour.setTheme()`, or `tour.setSteps()` while a tour is open.

## Installation

```bash
npm install luma-tour
```

## Quick Start (Vanilla JS / TypeScript)

```ts
import { createTour } from 'luma-tour';
import 'luma-tour/styles.css';

const tour = createTour({
  id: 'editor-onboarding',
  theme: 'spectral',
  progressStyle: 'dots',
  rememberCompletion: true,
  steps: [
    {
      id: 'edit-tool',
      target: '#edit-btn',
      title: 'Visual edit tool',
      description: 'Click Edit to select, annotate, or restyle elements directly in the preview.',
      placement: 'bottom-end',
    },
    {
      id: 'layers',
      target: '#layers-btn',
      title: 'Inspect layers',
      description: 'Jump between nested components without losing your scroll position.',
    },
  ],
  onComplete: () => {
    console.log('Onboarding completed!');
  },
});

tour.start();
```

## Quick Start (React)

```tsx
import { TourProvider, useTour } from 'luma-tour/react';
import 'luma-tour/styles.css';

function StartButton() {
  const { start, reset } = useTour();
  return <button onClick={() => { reset(); start(); }}>Start Tour</button>;
}

export function App() {
  return (
    <TourProvider
      id="my-app"
      theme={{
        glowEnabled: true,
        glowColors: ['#4f6ef7', '#e04f4f', '#eab308', '#22c55e'],
        ringColor: '#9b9df9',
      }}
      steps={[
        {
          id: 'welcome',
          target: '#edit-btn',
          title: 'Visual edit tool',
          description: 'Select, annotate, or restyle elements directly.',
        },
      ]}
    >
      <StartButton />
    </TourProvider>
  );
}
```

## Require Target Click (Force User Action)

On interactive steps where users must click the highlighted button to advance (no Next button shown), set `requireTargetClick: true`. Outside clicks, `ArrowRight`, and forward progress dot jumps are blocked while clicks on the highlighted target advance the tour automatically.

```ts
{
  id: 'exit-modal',
  target: '#cancel-btn',
  title: 'Exit Modal',
  description: 'You can cancel any time to discard changes and return to the list.',
  requireTargetClick: true,
  advanceDelay: 120,
  showBack: true,
  labels: { back: 'Previous' },
}
```

Use `showNext: false` on a step (or at the top level) if you only want to hide the Next button without blocking other navigation, or `showNext: true` to explicitly keep Next visible alongside `requireTargetClick: true`.

## Publishing to npm

```bash
cd packages/luma-tour
npm install
npm run test
npm run build
npm login
npm publish --access public
```

## License

MIT
