/** localStorage key for the index of the last sample that loaded. Only that number is stored. */
export const SAMPLE_STORAGE_KEY = 'hhi_sample';

/**
 * Reads the remembered sample index. Returns null when storage is missing or throws, or when the
 * stored value is not a whole number from 0 to length - 1. Call it only from an event handler.
 */
export function readSampleIndex(length: number): number | null {
  try {
    const raw = window.localStorage.getItem(SAMPLE_STORAGE_KEY);
    if (raw === null || !/^\d+$/.test(raw)) return null;
    const value = Number(raw);
    return Number.isSafeInteger(value) && value < length ? value : null;
  } catch {
    return null;
  }
}

/** Remembers the index of the sample that just loaded. Never throws. */
export function writeSampleIndex(index: number): void {
  try {
    window.localStorage.setItem(SAMPLE_STORAGE_KEY, String(index));
  } catch {
    // Storage is missing or full: the rotation then continues in memory only.
  }
}