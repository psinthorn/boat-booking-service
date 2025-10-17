import { NextRequest, NextResponse } from 'next/server';
import { weatherService } from '@/lib/services/weatherService';

// GET /api/weather - Get current weather and marine conditions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'complete';
    const locationId = searchParams.get('locationId');
    const daysParam = searchParams.get('days');
    const days = daysParam ? parseInt(daysParam, 10) : undefined;

    switch (type) {
      case 'current':
        const current = locationId 
          ? await weatherService.getCurrentWeatherForLocation(locationId)
          : await weatherService.getCurrentWeather();
        return NextResponse.json({
          success: true,
          data: current,
          lastUpdated: new Date().toISOString()
        });

      case 'forecast':
        const forecast = await weatherService.getWeatherForecast(days, locationId ?? undefined);
        return NextResponse.json({
          success: true,
          data: forecast,
          lastUpdated: new Date().toISOString()
        });

      case 'alerts':
        const alerts = await weatherService.getWeatherAlerts();
        return NextResponse.json({
          success: true,
          data: alerts,
          lastUpdated: new Date().toISOString()
        });

      case 'complete':
      default:
        const completeData = locationId 
          ? await weatherService.getCompleteWeatherDataForLocation(locationId, days ?? 5)
          : await weatherService.getCompleteWeatherData(days ?? 5);
        return NextResponse.json({
          success: true,
          data: completeData
        });
    }
  } catch (error: any) {
    console.error('Weather API error:', error);

    // Handle specific error cases
    if (error.message.includes('API key')) {
      return NextResponse.json({
        success: false,
        message: 'Weather service temporarily unavailable',
        error: 'Configuration error'
      }, { status: 503 });
    }

    if (error.message.includes('Weather API error')) {
      return NextResponse.json({
        success: false,
        message: 'Unable to fetch current weather data',
        error: 'External API error'
      }, { status: 502 });
    }

    return NextResponse.json({
      success: false,
      message: 'Weather service error',
      error: 'Internal server error'
    }, { status: 500 });
  }
}

// Handle CORS preflight requests
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
    },
  });
}