// Best-effort, in-memory rate limit. Each warm serverless instance keeps its
// own counters, so use a shared store (e.g. Upstash) if you need a hard limit.
const hits = new Map();

export function clientIp(req) {
  const forwarded = req.headers?.['x-real-ip'] || req.headers?.['x-forwarded-for'] || '';
  return String(forwarded).split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
}

/** Returns true when `key` has already used its `limit` within `windowMs`. */
export function isRateLimited(key, limit, windowMs, now = Date.now()) {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  const limited = recent.length >= limit;
  if (!limited) recent.push(now);
  hits.set(key, recent);
  return limited;
}
