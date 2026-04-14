/**
 * In-memory sliding-window rate limiter keyed by IP address.
 *
 * NOTE: x-forwarded-for can be spoofed by clients. This is acceptable for
 * MVP — it raises the cost of abuse without requiring infrastructure changes.
 * Replace with Redis-backed storage before scaling to multiple instances.
 */

// Map<ip, timestamp[]> — timestamps of requests within the current window
const _store = new Map<string, number[]>();

// Prevent unbounded growth if the server runs a long time under heavy load
const MAX_STORE_SIZE = 10_000;

/**
 * Returns true if the request is allowed, false if it should be rejected.
 *
 * @param ip       Client IP address used as the rate-limit key
 * @param limit    Maximum requests allowed within the window (default 15)
 * @param windowMs Sliding window duration in milliseconds (default 60 s)
 */
export function checkRateLimit(
  ip: string,
  limit = 15,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const windowStart = now - windowMs;

  // Evict oldest entry if the store is at capacity
  if (!_store.has(ip) && _store.size >= MAX_STORE_SIZE) {
    const oldest = _store.keys().next().value;
    if (oldest !== undefined) _store.delete(oldest);
  }

  const timestamps = (_store.get(ip) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= limit) {
    _store.set(ip, timestamps);
    return false;
  }

  timestamps.push(now);
  _store.set(ip, timestamps);
  return true;
}
