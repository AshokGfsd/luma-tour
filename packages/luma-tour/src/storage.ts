function safeStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getCompletionKey(tourId: string, customKey?: string): string {
  return customKey ? `${customKey}:completed` : `luma-tour:${tourId}:completed`;
}

export function getProgressKey(tourId: string, customKey?: string): string {
  return customKey ? `${customKey}:step` : `luma-tour:${tourId}:step`;
}

export function isTourCompleted(tourId: string, customKey?: string): boolean {
  const storage = safeStorage();
  if (!storage) return false;
  return storage.getItem(getCompletionKey(tourId, customKey)) === 'true';
}

export function markTourCompleted(tourId: string, customKey?: string): void {
  const storage = safeStorage();
  if (!storage) return;
  storage.setItem(getCompletionKey(tourId, customKey), 'true');
  storage.removeItem(getProgressKey(tourId, customKey));
}

export function resetTourCompletion(tourId: string, customKey?: string): void {
  const storage = safeStorage();
  if (!storage) return;
  storage.removeItem(getCompletionKey(tourId, customKey));
  storage.removeItem(getProgressKey(tourId, customKey));
}

export function saveTourStep(tourId: string, stepIndex: number, customKey?: string): void {
  const storage = safeStorage();
  if (!storage) return;
  storage.setItem(getProgressKey(tourId, customKey), String(stepIndex));
}

export function getSavedTourStep(tourId: string, customKey?: string): number | null {
  const storage = safeStorage();
  if (!storage) return null;
  const raw = storage.getItem(getProgressKey(tourId, customKey));
  if (raw === null) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}
