/* Copyright (c) 2024-present Wayvo Corp. */

import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { RateLimiter, rejectRateLimitedRequest } from '@/lib/core/server/ratelimit';
import { getContentSecurityPolicy } from '@/lib/core/server/secure-headers';

const rateLimiter = new RateLimiter();

export default auth((req) => {
  const pathname = req.nextUrl.pathname;
  if (pathname.startsWith('/api/auth/sso') || pathname.startsWith('/api/ping') || pathname.startsWith('/login')) {
    return NextResponse.next();
  }

  // Apply rate limiting to API routes
  if (pathname.startsWith('/api')) {
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : realIp || 'unknown';

    // Validate IP format
    const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    const validIp = ipRegex.test(ip) ? ip : 'unknown';

    if (rateLimiter.isRateLimited(validIp)) {
      return rejectRateLimitedRequest(validIp);
    }
  }

  if (!req.auth) {
    if (pathname.startsWith('/api')) {
      console.warn('Unauthorized API request', { pathname });
      return Response.json({ status: 'ERROR', message: 'Unauthorized' }, { status: 401 });
    }
    console.warn('Unauthorized page request', { pathname });
    const newUrl = new URL('/login', req.nextUrl.origin);
    return Response.redirect(newUrl);
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');

  return NextResponse.next({
    headers: {
      'x-pathname': pathname,
      'Content-Security-Policy': getContentSecurityPolicy(nonce),
      'x-nonce': nonce,
    },
  });
});

export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!api/auth|_next/static|_next/image|.*\\.png$|.*\\.jpg$|.*\\.ico$|.*\\.webp$).*)'],
};
