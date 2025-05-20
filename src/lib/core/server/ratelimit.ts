import logger from './logger';

// Rate limiter configuration
export const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute in milliseconds
export const MAX_REQUESTS_PER_WINDOW = 100; // Maximum requests per window

export class RateLimiter {
  private requests: Map<string, number[]>;

  constructor() {
    this.requests = new Map();
  }

  isRateLimited(ip: string | null): boolean {
    if (!ip) {
      return true;
    }

    const now = Date.now();
    const windowStart = now - RATE_LIMIT_WINDOW;

    // Get existing requests for this IP
    const timestamps = this.requests.get(ip) || [];

    // Remove old timestamps outside the current window
    const recentRequests = timestamps.filter((timestamp) => timestamp > windowStart);

    // Check if rate limit is exceeded
    if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
      return true;
    }

    // Add current request timestamp
    recentRequests.push(now);
    this.requests.set(ip, recentRequests);

    return false;
  }
}

export function rejectRateLimitedRequest(ip: string | null) {
  logger.error(`Rate limit exceeded for IP: ${ip}`);
  return Response.json(
    { error: 'Too many requests. Please try again later.' },
    {
      status: 429,
      headers: {
        'Retry-After': '60',
        'X-RateLimit-Limit': MAX_REQUESTS_PER_WINDOW.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': (Date.now() + RATE_LIMIT_WINDOW).toString(),
        'X-RateLimit-IP': ip || 'missing',
      },
    },
  );
}
