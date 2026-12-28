const DAY_MS = 24 * 60 * 60 * 1000;
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

/** Whole days since the epoch in Lagos time (UTC+1, no daylight saving). */
export function lagosDay(now: Date = new Date()) {
  return Math.floor((now.getTime() + LAGOS_OFFSET_MS) / DAY_MS);
}

export function rotationIndex(day: number, length: number) {
  if (length <= 0) return -1;
  return ((day % length) + length) % length;
}
