/**
 * Generate Content Security Policy with appropriate directives
 * Customize this based on application requirements
 */
export function getContentSecurityPolicy(nonce: string): string {
  // Allow connections to same origin, auth providers, and API endpoints
  const connectSrc = ["'self'"].filter(Boolean);

  // Allow images from same origin and data URLs (for embedded content)
  const imgSrc = ["'self'", 'data:', 'https://*.tile.openstreetmap.org'];

  // Allow styles from same origin and inline styles (helpful for component libraries)
  const styleSrc = ["'self'", "'unsafe-inline'"];

  // Script sources - restrictive by default
  const scriptSrc = ["'self'", `'nonce-${nonce}'`];

  // Only in development, allow 'unsafe-eval' for React refresh
  if (process.env.NODE_ENV === 'development') {
    scriptSrc.push("'unsafe-eval'");
  }

  return [
    `base-uri 'self'`,
    `connect-src ${connectSrc.join(' ')}`,
    `default-src 'self'`,
    `font-src 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'none'`,
    `img-src ${imgSrc.join(' ')}`,
    `object-src 'none'`,
    `script-src ${scriptSrc.join(' ')}`,
    `style-src ${styleSrc.join(' ')}`,
    `upgrade-insecure-requests`,
  ].join('; ');
}
