'use server';

import { NextResponse } from 'next/server';
import { executeQuery, getPoolStatus } from '@/lib/core/server/db';
import logger from '@/lib/core/server/logger';
import os from 'node:os';

/**
 * Health check endpoint that provides system status
 * and basic performance metrics
 *
 * @returns JSON with health status and metrics
 */
export async function GET() {
  const startTime = performance.now();
  let dbStatus = 'unknown';
  let dbResponseTime = 0;

  try {
    // Check database connectivity with simple query
    const dbStart = performance.now();
    const result: { rows: { health_check: number }[] } = await executeQuery('SELECT 1 as health_check', []);
    dbResponseTime = performance.now() - dbStart;
    dbStatus = result?.rows?.[0]?.health_check === 1 ? 'healthy' : 'degraded';
  } catch (error) {
    logger.error('Health check - Database error:', error);
    dbStatus = 'unhealthy';
  }

  const poolStatus = await getPoolStatus();
  // Collect memory usage statistics
  const memoryUsage = process.memoryUsage();
  const systemMemory = {
    total: os.totalmem(),
    free: os.freemem(),
    used: os.totalmem() - os.freemem(),
  };

  // Calculate response time for this request
  const responseTime = performance.now() - startTime;

  const healthStatus = dbStatus === 'healthy' ? 'healthy' : 'degraded';

  return NextResponse.json({
    status: healthStatus,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || 'unknown',
    services: {
      database: {
        status: dbStatus,
        responseTime: `${dbResponseTime.toFixed(2)}ms`,
        poolStatus,
      },
      server: {
        status: 'healthy', // Since we're responding, server is healthy
        uptime: process.uptime(),
        memoryUsage: {
          rss: `${(memoryUsage.rss / 1024 / 1024).toFixed(2)}MB`,
          heapTotal: `${(memoryUsage.heapTotal / 1024 / 1024).toFixed(2)}MB`,
          heapUsed: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`,
        },
        systemMemory: {
          total: `${(systemMemory.total / 1024 / 1024 / 1024).toFixed(2)}GB`,
          free: `${(systemMemory.free / 1024 / 1024 / 1024).toFixed(2)}GB`,
          used: `${(systemMemory.used / 1024 / 1024 / 1024).toFixed(2)}GB`,
        },
        platform: process.platform,
        nodeVersion: process.version,
      },
    },
    metrics: {
      responseTime: `${responseTime.toFixed(2)}ms`,
    },
  });
}
