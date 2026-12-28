import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createTour, LumaTour } from './core';
import type { ThemePresetName, TourOptions, TourStep, TourTheme } from './types';

export interface TourContextValue {
  isOpen: boolean;
  currentIndex: number;
  currentStep: TourStep | null;
  totalSteps: number;
  isCompleted: boolean;
  start: (stepIndex?: number) => void;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  goTo: (index: number) => Promise<void>;
  skip: () => Promise<void>;
  complete: () => Promise<void>;
  close: () => void;
  reset: () => void;
  setTheme: (theme: ThemePresetName | Partial<TourTheme>) => void;
  setSteps: (steps: TourStep[]) => void;
  updateOptions: (partial: Partial<TourOptions>) => void;
  refresh: () => void;
  tour: LumaTour | null;
}

const TourContext = createContext<TourContextValue | null>(null);

export interface TourProviderProps extends TourOptions {
  children: ReactNode;
}

export function TourProvider({ children, ...options }: TourProviderProps) {
  const tourRef = useRef<LumaTour | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentStep, setCurrentStep] = useState<TourStep | null>(null);
  const [totalSteps, setTotalSteps] = useState(options.steps.length);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    const instance = createTour({
      ...options,
      onStart: (step, index) => {
        setIsOpen(true);
        setCurrentIndex(index);
        setCurrentStep(step);
        setTotalSteps(instance.getTotalSteps());
        options.onStart?.(step, index);
      },
      onStepChange: (step, index, direction) => {
        setCurrentIndex(index);
        setCurrentStep(step);
        setTotalSteps(instance.getTotalSteps());
        options.onStepChange?.(step, index, direction);
      },
      onComplete: (lastStep) => {
        setIsCompleted(instance.isCompleted());
        options.onComplete?.(lastStep);
      },
      onClose: (step, index, reason) => {
        setIsOpen(false);
        setCurrentStep(null);
        options.onClose?.(step, index, reason);
      },
    });
    tourRef.current = instance;
    setIsCompleted(instance.isCompleted());

    return () => {
      instance.destroy();
      tourRef.current = null;
    };
    // Mount tour once and sync dynamic updates via updateOptions below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!tourRef.current) return;
    tourRef.current.updateOptions(options);
    setTotalSteps(options.steps.length);
  }, [options]);

  const start = useCallback((stepIndex?: number) => tourRef.current?.start(stepIndex), []);
  const next = useCallback(async () => {
    await tourRef.current?.next();
  }, []);
  const prev = useCallback(async () => {
    await tourRef.current?.prev();
  }, []);
  const goTo = useCallback(async (index: number) => {
    await tourRef.current?.goTo(index, 'jump');
  }, []);
  const skip = useCallback(async () => {
    await tourRef.current?.skip();
  }, []);
  const complete = useCallback(async () => {
    await tourRef.current?.complete();
  }, []);
  const close = useCallback(() => tourRef.current?.close('close'), []);
  const reset = useCallback(() => {
    tourRef.current?.reset();
    setIsCompleted(false);
  }, []);
  const setTheme = useCallback(
    (theme: ThemePresetName | Partial<TourTheme>) => tourRef.current?.setTheme(theme),
    []
  );
  const setSteps = useCallback((steps: TourStep[]) => tourRef.current?.setSteps(steps), []);
  const updateOptions = useCallback(
    (partial: Partial<TourOptions>) => tourRef.current?.updateOptions(partial),
    []
  );
  const refresh = useCallback(() => tourRef.current?.refresh(), []);

  const value = useMemo<TourContextValue>(
    () => ({
      isOpen,
      currentIndex,
      currentStep,
      totalSteps,
      isCompleted,
      start,
      next,
      prev,
      goTo,
      skip,
      complete,
      close,
      reset,
      setTheme,
      setSteps,
      updateOptions,
      refresh,
      tour: tourRef.current,
    }),
    [
      isOpen,
      currentIndex,
      currentStep,
      totalSteps,
      isCompleted,
      start,
      next,
      prev,
      goTo,
      skip,
      complete,
      close,
      reset,
      setTheme,
      setSteps,
      updateOptions,
      refresh,
    ]
  );

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTour(): TourContextValue {
  const ctx = useContext(TourContext);
  if (!ctx) {
    throw new Error('useTour() must be used inside a <TourProvider>.');
  }
  return ctx;
}
