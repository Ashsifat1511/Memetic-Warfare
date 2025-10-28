import { NextResponse } from 'next/server';

/**
 * Health Check Endpoint
 * 
 * Returns the health status of the application including:
 * - Uptime
 * - Memory usage
 * - Environment
 * - Timestamp
 * 
 * @returns JSON response with health status
 * 
 * @example
 * ```
 * GET /api/health
 * 
 * Response:
 * {
 *   "status": "healthy",
 *   "uptime": 12345.67,
 *   "timestamp": "2025-10-28T12:00:00.000Z",
 *   "environment": "production",
 *   "memory": {
 *     "rss": 12345678,
 *     "heapTotal": 12345678,
 *     "heapUsed": 12345678,
 *     "external": 12345678
 *   }
 * }
 * ```
 */
export async function GET() {
  const healthcheck = {
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '0.1.0',
  };

  try {
    // Additional health checks can be added here
    // For example: database connection, external API availability, etc.
    
    return NextResponse.json(healthcheck, { 
      status: 200,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });
  } catch (error) {
    const errorResponse = {
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    };
    
    return NextResponse.json(errorResponse, { 
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  }
}

/**
 * HEAD request for lightweight health checks
 */
export async function HEAD() {
  try {
    return new NextResponse(null, { status: 200 });
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}
