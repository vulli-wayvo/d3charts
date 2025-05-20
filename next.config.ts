import type { NextConfig } from 'next';
import webpack from 'webpack';

/**
 * Security headers following OWASP best practices
 * @see https://owasp.org/www-project-secure-headers/
 */
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
];

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',');

const nextConfig: NextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  experimental: {
    nodeMiddleware: true,
    serverActions: {
      allowedOrigins,
    },
  },
  productionBrowserSourceMaps: true,
  output: 'standalone',
  serverExternalPackages: ['oracledb'],
  serverRuntimeConfig: {
    noSSR: true,
  },
  // Add security headers to all responses
  async headers() {
    return [
      {
        // Apply these headers to all routes
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  webpack: (config) => {
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(/^node:/, (resource) => {
        // Remove the "node:" prefix before Webpack resolves the module.
        resource.request = resource.request.replace(/^node:/, '');
      }),
    );
    return config;
  },
};

export default nextConfig;
