// In-memory rate limiter for Next.js API routes
// For production, replace with Redis-backed limiter (e.g., upstash/ratelimit)

const store = new Map<string, { count: number; resetAt: number }>();

interface RateLimitOptions {
  windowMs: number; // milliseconds
  max: number;      // max requests per window
}

export function rateLimit(options: RateLimitOptions) {
  return function check(identifier: string): { success: boolean; remaining: number } {
    const now = Date.now();
    const record = store.get(identifier);

    if (!record || now > record.resetAt) {
      store.set(identifier, { count: 1, resetAt: now + options.windowMs });
      return { success: true, remaining: options.max - 1 };
    }

    if (record.count >= options.max) {
      return { success: false, remaining: 0 };
    }

    record.count++;
    return { success: true, remaining: options.max - record.count };
  };
}

// Pre-configured limiters
export const authLimiter = rateLimit({ windowMs: 60_000, max: 5 });       // 5 per minute
export const passwordResetLimiter = rateLimit({ windowMs: 3_600_000, max: 3 }); // 3 per hour
export const apiLimiter = rateLimit({ windowMs: 60_000, max: 20 });        // 20 per minute
