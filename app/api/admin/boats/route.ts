// Boats API endpoint with CRUD operations
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbService from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    // Get all boats with proper data transformation
    const boats = dbService.boats.getAll();
    
    // Transform data for admin interface
    const transformedBoats = boats.map(boat => ({
      ...boat,
      is_active: Boolean(boat.is_active),
      hourly_rate: boat.hourly_rate || 0,
      daily_rate: boat.daily_rate || 0,
      description: boat.description || '',
      amenities: boat.amenities || '',
      type: boat.type || ''
    }));
    
    return NextResponse.json(transformedBoats);

  } catch (error) {
    console.error('Error fetching boats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['name', 'type', 'capacity', 'hourly_rate', 'daily_rate'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    // Validate capacity is positive integer
    if (!Number.isInteger(body.capacity) || body.capacity <= 0) {
      return NextResponse.json({ error: 'Capacity must be a positive integer' }, { status: 400 });
    }

    // Validate rates
    if (body.hourly_rate < 0 || body.daily_rate < 0) {
      return NextResponse.json({ error: 'Rates cannot be negative' }, { status: 400 });
    }

    // Create boat
    const boatId = dbService.boats.create({
      name: body.name,
      type: body.type,
      capacity: body.capacity,
      description: body.description || '',
      amenities: body.amenities || '',
      hourly_rate: parseFloat(body.hourly_rate),
      daily_rate: parseFloat(body.daily_rate),
      is_active: body.is_active ? 1 : 0,
      maintenance_status: body.maintenance_status || 'OPERATIONAL'
    });

    // Get the created boat
    const newBoat = dbService.boats.getById(boatId);
    
    return NextResponse.json(newBoat, { status: 201 });

  } catch (error) {
    console.error('Error creating boat:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}