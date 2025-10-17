import { NextRequest, NextResponse } from 'next/server';
import { enhancedTourService } from '@/lib/services/enhancedTourService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const tourItemId = searchParams.get('tour_item_id');

    let schedules;

    if (startDate && endDate) {
      schedules = await enhancedTourService.getSchedulesByDateRange(
        startDate, 
        endDate, 
        tourItemId ? parseInt(tourItemId) : undefined
      );
    } else {
      schedules = await enhancedTourService.getUpcomingSchedules(
        limit ? parseInt(limit) : 10
      );
    }

    return NextResponse.json({
      success: true,
      data: schedules,
      count: schedules.length
    });
  } catch (error) {
    console.error('Error fetching tour schedules:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tour schedules' },
      { status: 500 }
    );
  }
}