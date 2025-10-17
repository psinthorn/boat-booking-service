import { NextRequest, NextResponse } from 'next/server';
import { recurringTourPatternService, tourScheduleExceptionService } from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const generateSchedules = searchParams.get('generateSchedules') === 'true';

    if (generateSchedules && startDate && endDate) {
      // Generate schedules for the date range
      const generatedSchedules = recurringTourPatternService.generateSchedulesForDateRange(startDate, endDate);
      return NextResponse.json({ 
        success: true, 
        data: generatedSchedules,
        type: 'generated-schedules'
      });
    }

    // Get all recurring patterns
    const patterns = recurringTourPatternService.getAll();
    return NextResponse.json({ 
      success: true, 
      data: patterns,
      type: 'recurring-patterns'
    });
  } catch (error) {
    console.error('Error fetching recurring tour patterns:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch recurring tour patterns' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Validate required fields
    if (!data.tour_type_id || !data.boat_id || !data.name || !data.departure_time || 
        !data.return_time || !data.available_spots || !data.price_per_person || 
        !data.start_date) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Set defaults
    const patternData = {
      ...data,
      days_of_week: data.days_of_week || '1,2,3,4,5,6,7', // Default to all days
      status: data.status || 'ACTIVE'
    };

    const patternId = recurringTourPatternService.create(patternData);
    
    return NextResponse.json({ 
      success: true, 
      data: { id: patternId },
      message: 'Recurring tour pattern created successfully'
    });
  } catch (error) {
    console.error('Error creating recurring tour pattern:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create recurring tour pattern' },
      { status: 500 }
    );
  }
}