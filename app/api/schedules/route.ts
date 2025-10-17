import { NextRequest, NextResponse } from 'next/server';
import dbService, { recurringTourPatternService } from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const boatId = searchParams.get('boatId');
    const tourTypeId = searchParams.get('tourTypeId');
    const includeRecurring = searchParams.get('includeRecurring') === 'true';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    let schedules;

    if (date) {
      // Get schedules for a specific date
      schedules = dbService.tourSchedules.getByDate(date);
      
      // Include recurring schedules if requested
      if (includeRecurring) {
        const recurringSchedules = recurringTourPatternService.generateSchedulesForDateRange(date, date);
        // Filter out ones that have exceptions
        const availableRecurring = recurringSchedules.filter(rs => !rs.has_exception);
        // Convert to regular schedule format
        const convertedSchedules = availableRecurring.map(rs => ({
          id: 0, // Virtual ID for recurring
          tour_type_id: rs.tour_type_id,
          boat_id: rs.boat_id,
          departure_time: rs.departure_time,
          return_time: rs.return_time,
          available_spots: rs.available_spots,
          price_per_person: rs.price_per_person,
          status: 'SCHEDULED',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          tour_type_name: rs.tour_type_name,
          boat_name: rs.boat_name,
          is_recurring: true
        }));
        schedules = [...schedules, ...convertedSchedules];
      }
    } else if (startDate && endDate) {
      // Get schedules for a date range
      const regularSchedules = dbService.tourSchedules.getByDateRange(startDate, endDate);
      
      if (includeRecurring) {
        const recurringSchedules = recurringTourPatternService.generateSchedulesForDateRange(startDate, endDate);
        const availableRecurring = recurringSchedules.filter(rs => !rs.has_exception);
        const convertedSchedules = availableRecurring.map(rs => ({
          id: 0, // Virtual ID for recurring
          tour_type_id: rs.tour_type_id,
          boat_id: rs.boat_id,
          departure_time: rs.departure_time,
          return_time: rs.return_time,
          available_spots: rs.available_spots,
          price_per_person: rs.price_per_person,
          status: 'SCHEDULED',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          tour_type_name: rs.tour_type_name,
          boat_name: rs.boat_name,
          is_recurring: true
        }));
        schedules = [...regularSchedules, ...convertedSchedules];
      } else {
        schedules = regularSchedules;
      }
    } else if (boatId) {
      // Get schedules for a specific boat
      schedules = dbService.tourSchedules.getByBoat(parseInt(boatId));
    } else if (tourTypeId) {
      // Get schedules for a specific tour type
      schedules = dbService.tourSchedules.getByTourType(parseInt(tourTypeId));
    } else {
      // Get upcoming schedules (next 30 days) including recurring
      schedules = dbService.tourSchedules.getActive();
      
      if (includeRecurring) {
        const today = new Date().toISOString().split('T')[0];
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 30);
        const endDateStr = endDate.toISOString().split('T')[0];
        
        const recurringSchedules = recurringTourPatternService.generateSchedulesForDateRange(today, endDateStr);
        const availableRecurring = recurringSchedules.filter(rs => !rs.has_exception);
        const convertedSchedules = availableRecurring.map(rs => ({
          id: 0, // Virtual ID for recurring
          tour_type_id: rs.tour_type_id,
          boat_id: rs.boat_id,
          departure_time: rs.departure_time,
          return_time: rs.return_time,
          available_spots: rs.available_spots,
          price_per_person: rs.price_per_person,
          status: 'SCHEDULED',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          tour_type_name: rs.tour_type_name,
          boat_name: rs.boat_name,
          is_recurring: true
        }));
        schedules = [...schedules, ...convertedSchedules];
      }
    }

    return NextResponse.json({
      success: true,
      data: schedules,
      count: schedules.length
    });

  } catch (error) {
    console.error('Error fetching tour schedules:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tour schedules' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['tour_type_id', 'boat_id', 'departure_time', 'return_time', 'available_spots', 'price_per_person'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    // Validate dates
    const departureTime = new Date(body.departure_time);
    const returnTime = new Date(body.return_time);
    
    if (departureTime >= returnTime) {
      return NextResponse.json({ error: 'Return time must be after departure time' }, { status: 400 });
    }

    if (departureTime <= new Date()) {
      return NextResponse.json({ error: 'Departure time must be in the future' }, { status: 400 });
    }

    // Create tour schedule
    const scheduleId = dbService.tourSchedules.create({
      tour_type_id: body.tour_type_id,
      boat_id: body.boat_id,
      departure_time: body.departure_time,
      return_time: body.return_time,
      available_spots: body.available_spots,
      price_per_person: parseFloat(body.price_per_person),
      status: body.status || 'SCHEDULED'
    });

    // Get the created schedule
    const newSchedule = dbService.tourSchedules.getById(scheduleId);
    
    return NextResponse.json({
      success: true,
      data: newSchedule
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating tour schedule:', error);
    return NextResponse.json(
      { error: 'Failed to create tour schedule' },
      { status: 500 }
    );
  }
}