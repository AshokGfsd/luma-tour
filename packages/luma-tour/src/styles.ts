export const LUMA_TOUR_CSS = `
.lt-root {
  --lt-bg: #1e1f22;
  --lt-border: rgba(255, 255, 255, 0.11);
  --lt-title: #f5f6f8;
  --lt-text: #d0d3da;
  --lt-muted: rgba(255, 255, 255, 0.34);
  --lt-accent: #f5f6f8;
  --lt-btn-bg: #32343a;
  --lt-btn-hover: #3e4149;
  --lt-btn-text: #f5f6f8;
  --lt-sec-btn-bg: transparent;
  --lt-sec-btn-text: #a5aab6;
  --lt-radius: 16px;
  --lt-width: 332px;
  --lt-font: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --lt-shadow: 0 22px 56px rgba(0, 0, 0, 0.56), 0 2px 10px rgba(0, 0, 0, 0.32);
  --lt-backdrop-color: #09090b;
  --lt-backdrop-opacity: 0.58;
  --lt-backdrop-blur: 0px;
  --lt-ring-color: #9b9df9;
  --lt-ring-width: 2px;
  --lt-ring-outer: rgba(139, 142, 248, 0.42);
  --lt-glow-1: #4f6ef7;
  --lt-glow-2: #e04f4f;
  --lt-glow-3: #eab308;
  --lt-glow-4: #22c55e;
  --lt-glow-opacity: 0.36;
  --lt-glow-blur: 28px;
  --lt-glow-height: 84px;
  --lt-arrow-size: 10px;
  --lt-duration: 240ms;
  position: fixed;
  inset: 0;
  pointer-events: none;
  font-family: var(--lt-font);
  box-sizing: border-box;
}

.lt-root *,
.lt-root *::before,
.lt-root *::after {
  box-sizing: border-box;
}

.lt-backdrop {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: auto;
  transition: opacity var(--lt-duration) cubic-bezier(0.16, 1, 0.3, 1);
  backdrop-filter: blur(var(--lt-backdrop-blur));
  -webkit-backdrop-filter: blur(var(--lt-backdrop-blur));
}

.lt-backdrop-svg {
  display: block;
  width: 100%;
  height: 100%;
}

.lt-shield {
  position: fixed;
  background: transparent;
  pointer-events: auto;
  cursor: default;
}

.lt-ring {
  position: fixed;
  pointer-events: none;
  border-radius: 10px;
  border: var(--lt-ring-width) solid var(--lt-ring-color);
  transition:
    transform var(--lt-duration) cubic-bezier(0.16, 1, 0.3, 1),
    width var(--lt-duration) cubic-bezier(0.16, 1, 0.3, 1),
    height var(--lt-duration) cubic-bezier(0.16, 1, 0.3, 1),
    border-radius var(--lt-duration) cubic-bezier(0.16, 1, 0.3, 1),
    opacity var(--lt-duration) cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

.lt-ring--glow {
  box-shadow:
    0 0 0 2px var(--lt-ring-outer),
    0 0 18px 1px var(--lt-ring-outer),
    inset 0 0 8px rgba(155, 157, 249, 0.14);
}

.lt-ring--pulse {
  animation: lt-ring-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes lt-ring-pulse {
  0%, 100% {
    box-shadow:
      0 0 0 2px var(--lt-ring-outer),
      0 0 14px 1px var(--lt-ring-outer);
  }
  50% {
    box-shadow:
      0 0 0 5px var(--lt-ring-outer),
      0 0 26px 4px var(--lt-ring-outer);
  }
}

.lt-popover {
  position: fixed;
  top: 0;
  left: 0;
  width: min(var(--lt-width), calc(100vw - 24px));
  background: var(--lt-bg);
  color: var(--lt-text);
  border: 1px solid var(--lt-border);
  border-radius: var(--lt-radius);
  box-shadow: var(--lt-shadow);
  pointer-events: auto;
  outline: none;
  transition:
    transform var(--lt-duration) cubic-bezier(0.16, 1, 0.3, 1),
    opacity 180ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

.lt-popover-inner {
  position: relative;
  overflow: hidden;
  border-radius: calc(var(--lt-radius) - 1px);
  padding: 20px 20px 18px 20px;
  z-index: 1;
}

.lt-glow-layer {
  position: absolute;
  left: -12%;
  right: -12%;
  bottom: -24px;
  height: var(--lt-glow-height);
  pointer-events: none;
  opacity: var(--lt-glow-opacity);
  filter: blur(var(--lt-glow-blur));
  z-index: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.lt-glow-orb {
  flex: 1;
  height: 100%;
  border-radius: 999px;
}

.lt-glow-orb--1 {
  background: var(--lt-glow-1);
  transform: translateY(10%);
}

.lt-glow-orb--2 {
  background: var(--lt-glow-2);
  transform: translateY(18%);
}

.lt-glow-orb--3 {
  background: var(--lt-glow-3);
  transform: translateY(20%);
}

.lt-glow-orb--4 {
  background: var(--lt-glow-4);
  transform: translateY(14%);
}

.lt-arrow {
  position: absolute;
  width: var(--lt-arrow-size);
  height: var(--lt-arrow-size);
  background: var(--lt-bg);
  transform: rotate(45deg);
  z-index: 0;
  pointer-events: none;
}

.lt-arrow--top {
  top: calc(var(--lt-arrow-size) / -2 - 0.5px);
  border-top: 1px solid var(--lt-border);
  border-left: 1px solid var(--lt-border);
  margin-left: calc(var(--lt-arrow-size) / -2);
}

.lt-arrow--bottom {
  bottom: calc(var(--lt-arrow-size) / -2 - 0.5px);
  border-bottom: 1px solid var(--lt-border);
  border-right: 1px solid var(--lt-border);
  margin-left: calc(var(--lt-arrow-size) / -2);
}

.lt-arrow--left {
  left: calc(var(--lt-arrow-size) / -2 - 0.5px);
  border-bottom: 1px solid var(--lt-border);
  border-left: 1px solid var(--lt-border);
  margin-top: calc(var(--lt-arrow-size) / -2);
}

.lt-arrow--right {
  right: calc(var(--lt-arrow-size) / -2 - 0.5px);
  border-top: 1px solid var(--lt-border);
  border-right: 1px solid var(--lt-border);
  margin-top: calc(var(--lt-arrow-size) / -2);
}

.lt-content {
  position: relative;
  z-index: 2;
}

.lt-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.lt-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--lt-title);
}

.lt-close {
  appearance: none;
  background: transparent;
  border: 0;
  padding: 2px;
  margin: -2px -4px 0 0;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  color: var(--lt-text);
  opacity: 0.72;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: opacity 150ms ease, background-color 150ms ease;
  flex-shrink: 0;
}

.lt-close:hover {
  opacity: 1;
  background: rgba(128, 128, 128, 0.16);
}

.lt-close:focus-visible,
.lt-btn:focus-visible,
.lt-dot:focus-visible {
  outline: 2px solid var(--lt-ring-color);
  outline-offset: 2px;
}

.lt-media {
  margin: 10px 0 12px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--lt-border);
  background: rgba(0, 0, 0, 0.25);
}

.lt-media img,
.lt-media video {
  display: block;
  width: 100%;
  object-fit: cover;
}

.lt-description {
  margin: 0;
  font-size: 13.75px;
  line-height: 1.54;
  color: var(--lt-text);
}

.lt-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 22px;
}

.lt-progress {
  display: flex;
  align-items: center;
  min-width: 0;
  flex: 1;
}

.lt-dots {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.lt-dot {
  appearance: none;
  border: 0;
  padding: 0;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--lt-muted);
  cursor: pointer;
  transition: transform 150ms ease, background-color 150ms ease;
}

.lt-dot--active {
  background: var(--lt-accent);
  transform: scale(1.12);
}

.lt-dot:disabled {
  cursor: default;
  opacity: 0.4;
}

.lt-bar-track {
  width: 100%;
  max-width: 112px;
  height: 4px;
  border-radius: 999px;
  background: var(--lt-muted);
  overflow: hidden;
}

.lt-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--lt-accent);
  transition: width 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.lt-fraction {
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  color: var(--lt-sec-btn-text);
  letter-spacing: 0.01em;
}

.lt-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.lt-btn {
  appearance: none;
  border: 0;
  border-radius: 10px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1;
  padding: 10px 18px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 150ms ease, transform 120ms ease, color 150ms ease;
}

.lt-btn:active {
  transform: scale(0.97);
}

.lt-btn--primary {
  background: var(--lt-btn-bg);
  color: var(--lt-btn-text);
}

.lt-btn--primary:hover {
  background: var(--lt-btn-hover);
}

.lt-btn--secondary {
  background: var(--lt-sec-btn-bg);
  color: var(--lt-sec-btn-text);
  padding: 10px 12px;
  font-weight: 500;
}

.lt-btn--secondary:hover {
  color: var(--lt-title);
}

.lt-btn--skip {
  background: transparent;
  color: var(--lt-sec-btn-text);
  padding: 10px 8px;
  font-weight: 500;
  font-size: 12.5px;
}

.lt-btn--skip:hover {
  color: var(--lt-title);
}

@media (prefers-reduced-motion: reduce) {
  .lt-backdrop,
  .lt-ring,
  .lt-popover,
  .lt-bar-fill,
  .lt-dot,
  .lt-btn {
    transition: none !important;
    animation: none !important;
  }
}
`;

let injectedStyleEl: HTMLStyleElement | null = null;

export function injectStyles(): void {
  if (typeof document === 'undefined') return;
  if (injectedStyleEl && document.head.contains(injectedStyleEl)) return;
  const existing = document.getElementById('luma-tour-styles') as HTMLStyleElement | null;
  if (existing) {
    injectedStyleEl = existing;
    return;
  }
  const style = document.createElement('style');
  style.id = 'luma-tour-styles';
  style.textContent = LUMA_TOUR_CSS;
  document.head.appendChild(style);
  injectedStyleEl = style;
}
