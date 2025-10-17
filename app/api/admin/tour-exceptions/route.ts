import { NextRequest, NextResponse } from 'next/server';
import { tourScheduleExceptionService } from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const patternId = searchParams.get('patternId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (patternId) {
      // Get exceptions for a specific pattern
      const exceptions = tourScheduleExceptionService.getByPatternId(parseInt(patternId));
      return NextResponse.json({ success: true, data: exceptions });
    }

    if (startDate && endDate) {
      // Get exceptions in date range
      const exceptions = tourScheduleExceptionService.getExceptionsInDateRange(startDate, endDate);
      return NextResponse.json({ success: true, data: exceptions });
    }

    // Get all exceptions
    const exceptions = tourScheduleExceptionService.getAll();
    return NextResponse.json({ success: true, data: exceptions });
  } catch (error) {
    console.error('Error fetching tour exceptions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tour exceptions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Handle multiple exceptions (array) or single exception (object)
    if (Array.isArray(data.exceptions)) {
      // Create multiple exceptions
      const exceptions = data.exceptions.map((exception: any) => ({
        recurring_pattern_id: exception.recurring_pattern_id,
        exception_date: exception.exception_date,
        reason: exception.reason,
        reason_details: exception.reason_details,
        created_by: exception.created_by || 'admin'
      }));

      const ids = tourScheduleExceptionService.createMultiple(exceptions);
      
      return NextResponse.json({ 
        success: true, 
        data: { ids, count: ids.length },
        message: `${ids.length} exceptions created successfully`
      });
    } else {
      // Create single exception
      if (!data.recurring_pattern_id || !data.exception_date || !data.reason) {
        return NextResponse.json(
          { success: false, error: 'Missing required fields: recurring_pattern_id, exception_date, reason' },
          { status: 400 }
        );
      }

      const exceptionData = {
        recurring_pattern_id: data.recurring_pattern_id,
        exception_date: data.exception_date,
        reason: data.reason,
        reason_details: data.reason_details,
        created_by: data.created_by || 'admin'
      };

      const exceptionId = tourScheduleExceptionService.create(exceptionData);
      
      return NextResponse.json({ 
        success: true, 
        data: { id: exceptionId },
        message: 'Tour exception created successfully'
      });
    }
  } catch (error) {
    console.error('Error creating tour exception:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create tour exception' },
      { status: 500 }
    );
  }
}