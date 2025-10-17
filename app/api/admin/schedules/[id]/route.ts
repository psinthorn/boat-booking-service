import { NextRequest, NextResponse } from 'next/server';
import dbService from '@/lib/services/dbService';

// GET /api/admin/schedules/[id] - Get specific schedule
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const scheduleId = parseInt(params.id);
    if (isNaN(scheduleId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid schedule ID' },
        { status: 400 }
      );
    }

    const schedule = dbService.tourSchedules.getById(scheduleId);
    if (!schedule) {
      return NextResponse.json(
        { success: false, error: 'Schedule not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: schedule
    });
  } catch (error) {
    console.error('Error fetching schedule:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch schedule' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/schedules/[id] - Update schedule
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const scheduleId = parseInt(params.id);
    if (isNaN(scheduleId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid schedule ID' },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Check if schedule exists
    const existingSchedule = dbService.tourSchedules.getById(scheduleId);
    if (!existingSchedule) {
      return NextResponse.json(
        { success: false, error: 'Schedule not found' },
        { status: 404 }
      );
    }

    // Validate dates if provided
    if (body.departure_time && body.return_time) {
      const departureTime = new Date(body.departure_time);
      const returnTime = new Date(body.return_time);
      
      if (departureTime >= returnTime) {
        return NextResponse.json(
          { success: false, error: 'Return time must be after departure time' },
          { status: 400 }
        );
      }
    }

    // Validate boat capacity if changing boat or available spots
    if (body.boat_id || body.available_spots) {
      const boatId = body.boat_id || existingSchedule.boat_id;
      const availableSpots = body.available_spots || existingSchedule.available_spots;
      
      const boat = dbService.boats.getById(boatId);
      if (boat && availableSpots > boat.capacity) {
        return NextResponse.json(
          { success: false, error: `Available spots cannot exceed boat capacity (${boat.capacity})` },
          { status: 400 }
        );
      }
    }

    // Update the schedule
    const updateData = {
      ...(body.tour_type_id && { tour_type_id: body.tour_type_id }),
      ...(body.boat_id && { boat_id: body.boat_id }),
      ...(body.departure_time && { departure_time: body.departure_time }),
      ...(body.return_time && { return_time: body.return_time }),
      ...(body.available_spots !== undefined && { available_spots: body.available_spots }),
      ...(body.price_per_person !== undefined && { price_per_person: body.price_per_person }),
      ...(body.status && { status: body.status })
    };

    const updated = dbService.tourSchedules.update(scheduleId, updateData);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Failed to update schedule' },
        { status: 500 }
      );
    }

    const updatedSchedule = dbService.tourSchedules.getById(scheduleId);
    return NextResponse.json({
      success: true,
      data: updatedSchedule,
      message: 'Schedule updated successfully'
    });

  } catch (error) {
    console.error('Error updating schedule:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update schedule' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/schedules/[id] - Delete schedule
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const scheduleId = parseInt(params.id);
    if (isNaN(scheduleId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid schedule ID' },
        { status: 400 }
      );
    }

    // Check if schedule exists
    const existingSchedule = dbService.tourSchedules.getById(scheduleId);
    if (!existingSchedule) {
      return NextResponse.json(
        { success: false, error: 'Schedule not found' },
        { status: 404 }
      );
    }

    const deleted = dbService.tourSchedules.delete(scheduleId);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Failed to delete schedule' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Schedule deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting schedule:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete schedule' },
      { status: 500 }
    );
  }
}