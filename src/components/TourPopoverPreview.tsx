import { X } from 'lucide-react';
import { canJumpToStep, computeProgressPercent, isStepForwardLocked, shouldShowNextButton } from '../../packages/luma-tour/src/index';
import type { ProgressStyle, TourTheme } from '../../packages/luma-tour/src/index';

export interface PreviewPopoverProps {
  theme: TourTheme;
  title: string;
  description: string;
  stepIndex: number;
  totalSteps: number;
  progressStyle: ProgressStyle;
  showTitle: boolean;
  showClose: boolean;
  showBack: boolean;
  showSkip: boolean;
  showProgress: boolean;
  showNext?: boolean;
  requireTargetClick?: boolean;
  labels: { next: string; back: string; skip: string; done: string };
  arrowSide?: 'top' | 'bottom' | 'left' | 'right' | 'none';
  arrowAlignPx?: number | string;
  compact?: boolean;
  onStepClick?: (index: number) => void;
  onNext?: () => void;
  onPrev?: () => void;
  onSkip?: () => void;
  onClose?: () => void;
}

export function TourPopoverPreview({
  theme,
  title,
  description,
  stepIndex,
  totalSteps,
  progressStyle,
  showTitle,
  showClose,
  showBack,
  showSkip,
  showProgress,
  showNext,
  requireTargetClick = false,
  labels,
  arrowSide = 'top',
  arrowAlignPx = '80%',
  compact = false,
  onStepClick,
  onNext,
  onPrev,
  onSkip,
  onClose,
}: PreviewPopoverProps) {
  const isLast = stepIndex === totalSteps - 1;
  const isFirst = stepIndex === 0;
  const nextVisible = shouldShowNextButton({ showNext, requireTargetClick }, true);
  const forwardLocked = isStepForwardLocked({ requireTargetClick });
  const arrowSize = compact ? Math.min(theme.arrowSize, 9) : theme.arrowSize;
  const width = compact ? '100%' : `min(${theme.popoverWidth}px, 100%)`;

  const arrowStyle: React.CSSProperties = {
    width: arrowSize,
    height: arrowSize,
    backgroundColor: theme.surfaceBg,
    transform: 'rotate(45deg)',
    position: 'absolute',
    zIndex: 0,
    pointerEvents: 'none',
  };

  if (arrowSide === 'top') {
    arrowStyle.top = -(arrowSize / 2) - 0.5;
    arrowStyle.left = arrowAlignPx;
    arrowStyle.marginLeft = -(arrowSize / 2);
    arrowStyle.borderTop = `1px solid ${theme.surfaceBorder}`;
    arrowStyle.borderLeft = `1px solid ${theme.surfaceBorder}`;
  } else if (arrowSide === 'bottom') {
    arrowStyle.bottom = -(arrowSize / 2) - 0.5;
    arrowStyle.left = arrowAlignPx;
    arrowStyle.marginLeft = -(arrowSize / 2);
    arrowStyle.borderBottom = `1px solid ${theme.surfaceBorder}`;
    arrowStyle.borderRight = `1px solid ${theme.surfaceBorder}`;
  }

  return (
    <div
      className="relative select-none transition-all duration-200"
      style={{
        width,
        backgroundColor: theme.surfaceBg,
        color: theme.textColor,
        border: `1px solid ${theme.surfaceBorder}`,
        borderRadius: `${theme.radius}px`,
        boxShadow: theme.shadow,
        fontFamily: theme.fontFamily,
      }}
    >
      {theme.arrowEnabled && arrowSide !== 'none' && (
        <div aria-hidden="true" style={arrowStyle} />
      )}

      <div
        className="relative overflow-hidden"
        style={{
          borderRadius: `${Math.max(0, theme.radius - 1)}px`,
          padding: compact ? '16px 16px 14px' : '20px 20px 18px',
        }}
      >
        {theme.glowEnabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[12%] -right-[12%] -bottom-6 flex items-end justify-between"
            style={{
              height: `${compact ? Math.round(theme.glowHeight * 0.78) : theme.glowHeight}px`,
              opacity: theme.glowIntensity,
              filter: `blur(${theme.glowBlur}px)`,
              zIndex: 0,
            }}
          >
            <span
              className="h-full flex-1 rounded-full"
              style={{ backgroundColor: theme.glowColors[0], transform: 'translateY(10%)' }}
            />
            <span
              className="h-full flex-1 rounded-full"
              style={{ backgroundColor: theme.glowColors[1], transform: 'translateY(18%)' }}
            />
            <span
              className="h-full flex-1 rounded-full"
              style={{ backgroundColor: theme.glowColors[2], transform: 'translateY(20%)' }}
            />
            <span
              className="h-full flex-1 rounded-full"
              style={{ backgroundColor: theme.glowColors[3], transform: 'translateY(14%)' }}
            />
          </div>
        )}

        <div className="relative z-10">
          {(showTitle || showClose) && (
            <div className="mb-2 flex items-start justify-between gap-3">
              {showTitle ? (
                <h3
                  className="font-semibold leading-snug tracking-[-0.01em]"
                  style={{
                    color: theme.titleColor,
                    fontSize: compact ? '14.5px' : '16px',
                  }}
                >
                  {title}
                </h3>
              ) : (
                <span />
              )}

              {showClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview tooltip"
                  className="-mr-1 -mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ color: theme.textColor, outlineColor: theme.ringColor }}
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              )}
            </div>
          )}

          <p
            className="leading-[1.54]"
            style={{
              color: theme.textColor,
              fontSize: compact ? '12.5px' : '13.75px',
            }}
          >
            {description}
          </p>

          <div
            className="flex items-center justify-between gap-3"
            style={{ marginTop: compact ? '16px' : '22px' }}
          >
            <div className="flex min-w-0 flex-1 items-center">
              {showProgress && progressStyle === 'dots' && (
                <div className="flex items-center gap-[7px]" role="tablist" aria-label="Tour steps">
                  {Array.from({ length: totalSteps }).map((_, i) => {
                    const lockedForward = forwardLocked && i > stepIndex;
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={lockedForward}
                        onClick={() => {
                          if (canJumpToStep(stepIndex, i, { requireTargetClick })) {
                            onStepClick?.(i);
                          }
                        }}
                        aria-label={`Preview step ${i + 1} of ${totalSteps}`}
                        aria-current={i === stepIndex ? 'step' : undefined}
                        className={`h-[6px] w-[6px] rounded-full transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                          lockedForward ? 'cursor-default opacity-40' : 'cursor-pointer'
                        }`}
                        style={{
                          backgroundColor: i === stepIndex ? theme.accentColor : theme.mutedColor,
                          transform: i === stepIndex ? 'scale(1.12)' : 'scale(1)',
                          outlineColor: theme.ringColor,
                        }}
                      />
                    );
                  })}
                </div>
              )}

              {showProgress && progressStyle === 'bar' && (
                <div
                  className="h-1 w-full max-w-[104px] overflow-hidden rounded-full"
                  style={{ backgroundColor: theme.mutedColor }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${computeProgressPercent(stepIndex, totalSteps)}%`,
                      backgroundColor: theme.accentColor,
                    }}
                  />
                </div>
              )}

              {showProgress && progressStyle === 'fraction' && (
                <span
                  className="text-xs font-medium tabular-nums"
                  style={{ color: theme.secondaryButtonText }}
                >
                  {stepIndex + 1} / {totalSteps}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {showSkip && !isLast && (
                <button
                  type="button"
                  onClick={onSkip}
                  className="cursor-pointer whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ color: theme.secondaryButtonText, outlineColor: theme.ringColor }}
                >
                  {labels.skip}
                </button>
              )}

              {showBack && !isFirst && (
                <button
                  type="button"
                  onClick={onPrev}
                  className="cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    backgroundColor: theme.secondaryButtonBg,
                    color: theme.secondaryButtonText,
                    outlineColor: theme.ringColor,
                  }}
                >
                  {labels.back}
                </button>
              )}

              {nextVisible && (
                <button
                  type="button"
                  onClick={onNext}
                  className="cursor-pointer whitespace-nowrap rounded-[10px] font-semibold leading-none transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    backgroundColor: theme.buttonBg,
                    color: theme.buttonText,
                    fontSize: compact ? '12.5px' : '13.5px',
                    padding: compact ? '8px 14px' : '10px 18px',
                    outlineColor: theme.ringColor,
                  }}
                >
                  {isLast ? labels.done : labels.next}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
