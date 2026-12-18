/**
 * Lightweight in-memory sliding-window rate limiter for server-side API routes.
 * Protects Gemini API quota during public hackathon judging; overflows degrade
 * gracefully to deterministic fallback mode rather than breaking the user flow.
 */

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  resetAfterMs: number;
}

const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 30,
  windowMs: 60_000,
};

export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly config: RateLimitConfig;

  constructor(config: Partial<RateLimitConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  check(key: string, now = Date.now()): RateLimitDecision {
    const windowStart = now - this.config.windowMs;
    const existing = (this.hits.get(key) ?? []).filter((ts) => ts > windowStart);

    if (existing.length >= this.config.maxRequests) {
      const oldest = existing[0] ?? now;
      this.hits.set(key, existing);
      return {
        allowed: false,
        remaining: 0,
        resetAfterMs: Math.max(0, oldest + this.config.windowMs - now),
      };
    }

    existing.push(now);
    this.hits.set(key, existing);

    // Opportunistic prune to keep memory bounded
    if (this.hits.size > 500) {
      for (const [k, timestamps] of this.hits.entries()) {
        const fresh = timestamps.filter((ts) => ts > windowStart);
        if (fresh.length === 0) this.hits.delete(k);
        else this.hits.set(k, fresh);
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.config.maxRequests - existing.length),
      resetAfterMs: this.config.windowMs,
    };
  }

  reset(): void {
    this.hits.clear();
  }
}

export const classifyRateLimiter = new SlidingWindowRateLimiter(DEFAULT_CONFIG);

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}
