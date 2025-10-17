// Tour schedules API endpoint with CRUD operations
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbService from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.role) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    // Get schedules
    const schedules = activeOnly ? dbService.tourSchedules.getActive() : dbService.tourSchedules.getAll();
    
    return NextResponse.json({
      success: true,
      data: schedules
    });

  } catch (error) {
    console.error('Error fetching tour schedules:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication and permissions
    const session = await getServerSession(authOptions);
    if (!session?.user?.role) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions - only SUPER_ADMIN and INVENTORY_MANAGER can create schedules
    const userRole = session.user.role;
    const canCreateSchedule = ['SUPER_ADMIN', 'INVENTORY_MANAGER'].includes(userRole);
    if (!canCreateSchedule) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['tour_type_id', 'boat_id', 'departure_date', 'departure_time', 'available_seats', 'price_per_seat'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    // Create schedule
    const scheduleId = dbService.tourSchedules.create({
      tour_type_id: body.tour_type_id,
      boat_id: body.boat_id,
      departure_date: body.departure_date,
      departure_time: body.departure_time,
      available_seats: body.available_seats,
      price_per_seat: body.price_per_seat,
      status: body.status || 'ACTIVE'
    });

    // Get the created schedule with joined data
    const newSchedule = dbService.tourSchedules.getById(scheduleId);
    
    return NextResponse.json({
      success: true,
      data: newSchedule
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating tour schedule:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}