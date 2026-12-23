import 'server-only'

/**
 * Small in-memory sliding-window limiter. Adequate for a single Node.js instance;
 * swap for Redis/Upstash if the site is ever deployed across several instances.
 */
const hits = new Map<string, number[]>()

export function rateLimit(key: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) {
    hits.set(key, recent)
    return { ok: false as const, retryAfterMs: windowMs - (now - recent[0]) }
  }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k)
  }
  return { ok: true as const }
}

/**
 * Best-effort client IP for rate limiting.
 * Prefers X-Real-IP (set by the reverse proxy), otherwise the right-most X-Forwarded-For entry —
 * the one appended by the nearest proxy, which a client cannot forge. Set TRUSTED_PROXY_HOPS when
 * more than one proxy (e.g. CDN + nginx) sits in front of the app.
 */
export function clientIp(h: Headers): string {
  const realIp = h.get('x-real-ip')?.trim()
  if (realIp) return realIp
  const chain = (h.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (chain.length === 0) return 'unknown'
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1)
  return chain[Math.max(0, chain.length - hops)]
}
