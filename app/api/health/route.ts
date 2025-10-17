// Health Check API Endpoint for Docker
import { NextRequest, NextResponse } from 'next/server';
import { query } from '../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    // Check database connection
    const result = await query('SELECT 1 as health_check');
    
    if (result.rows.length > 0) {
      return NextResponse.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        services: {
          database: 'connected',
          application: 'running'
        }
      }, { status: 200 });
    } else {
      throw new Error('Database query failed');
    }
  } catch (error) {
    console.error('Health check failed:', error);
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
      services: {
        database: 'disconnected',
        application: 'running'
      }
    }, { status: 503 });
  }
}