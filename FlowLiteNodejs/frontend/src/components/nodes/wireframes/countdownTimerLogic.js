export const DEFAULT_TIMER_SECONDS = 225;
export const MIN_TIMER_SECONDS = 1;
export const MAX_TIMER_SECONDS = 359999;

export function clampDuration(value, fallback = DEFAULT_TIMER_SECONDS) {
  const numeric = Number(value);
  const safeValue = Number.isFinite(numeric) ? numeric : fallback;
  return Math.min(MAX_TIMER_SECONDS, Math.max(MIN_TIMER_SECONDS, Math.trunc(safeValue)));
}

export function splitDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  return {
    hours: Math.floor(safeSeconds / 3600),
    minutes: Math.floor((safeSeconds % 3600) / 60),
    seconds: safeSeconds % 60,
  };
}

export function formatTimeUnit(value) {
  return String(value).padStart(2, '0');
}

export function getRemainingMilliseconds(deadline, now = Date.now()) {
  const numericDeadline = Number(deadline);
  if (!Number.isFinite(numericDeadline)) return 0;
  return Math.max(0, numericDeadline - now);
}

export function calculateProgress(durationSeconds, remainingMilliseconds) {
  const totalMilliseconds = clampDuration(durationSeconds) * 1000;
  const remaining = Math.min(totalMilliseconds, Math.max(0, Number(remainingMilliseconds) || 0));
  return Math.min(1, Math.max(0, 1 - remaining / totalMilliseconds));
}
