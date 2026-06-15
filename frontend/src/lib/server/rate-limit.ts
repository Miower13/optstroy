import { ApiError } from './api';

const buckets = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const LIMIT = 10;

export function checkAuthRateLimit(ip: string) {
  const now = Date.now();
  const current = buckets.get(ip);

  if (!current || current.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  current.count += 1;

  if (current.count > LIMIT) {
    throw new ApiError('Слишком много попыток, попробуйте позже', 429);
  }
}
