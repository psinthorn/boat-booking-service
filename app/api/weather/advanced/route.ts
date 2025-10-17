import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');

  try {
    switch (action) {
      case 'alerts':
        return NextResponse.json({ alerts: [] }, {
          headers: {
            'Cache-Control': 'no-cache, must-revalidate',
          }
        });

      case 'history':
        return NextResponse.json({ history: [] }, {
          headers: {
            'Cache-Control': 'public, max-age=300',
          }
        });

      case 'stats':
        const mockStats = {
          weather: {
            total_readings: 0,
            avg_temperature: 20,
            avg_wind_speed: 5,
            avg_wave_height: 1,
            avg_suitability: 75,
            excellent_days: 0,
            good_days: 0,
            fair_days: 0,
            poor_days: 0,
            unsafe_days: 0
          },
          alerts: {
            total_alerts: 0,
            minor_alerts: 0,
            moderate_alerts: 0,
            severe_alerts: 0,
            extreme_alerts: 0,
            avg_duration_hours: 0
          }
        };
        return NextResponse.json(mockStats, {
          headers: {
            'Cache-Control': 'public, max-age=600',
          }
        });

      default:
        return NextResponse.json({
          weather: {
            main: { temp: 22 },
            wind: { speed: 5 },
            weather: [{ main: 'Clear', description: 'clear sky' }]
          },
          alerts: { triggered: [], active: [] },
          timestamp: new Date().toISOString()
        });
    }

  } catch (error) {
    console.error('Weather API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch weather data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'resolve':
        return NextResponse.json({ success: true });
      case 'dismiss':
        return NextResponse.json({ success: true });
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Weather API POST error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process request',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}