import { NextRequest, NextResponse } from 'next/server';
import dbService from '@/lib/services/dbService';

interface Params {
  params: {
    id: string;
  };
}

// GET /api/admin/boats/[id] - Get specific boat
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const id = parseInt(params.id);
    
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid boat ID' }, { status: 400 });
    }

    const boat = dbService.boats.getById(id);
    
    if (!boat) {
      return NextResponse.json({ error: 'Boat not found' }, { status: 404 });
    }

    // Transform data for frontend
    const transformedBoat = {
      ...boat,
      is_active: Boolean(boat.is_active),
      hourly_rate: boat.hourly_rate || 0,
      daily_rate: boat.daily_rate || 0,
      description: boat.description || '',
      amenities: boat.amenities || '',
      type: boat.type || ''
    };

    return NextResponse.json(transformedBoat);
  } catch (error) {
    console.error('Error fetching boat:', error);
    return NextResponse.json(
      { error: 'Failed to fetch boat' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/boats/[id] - Update boat
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const id = parseInt(params.id);
    
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid boat ID' }, { status: 400 });
    }

    const data = await request.json();

    // Validate required fields if provided
    if (data.capacity !== undefined && (!Number.isInteger(data.capacity) || data.capacity <= 0)) {
      return NextResponse.json({ error: 'Capacity must be a positive integer' }, { status: 400 });
    }

    if ((data.hourly_rate !== undefined && data.hourly_rate < 0) || 
        (data.daily_rate !== undefined && data.daily_rate < 0)) {
      return NextResponse.json({ error: 'Rates cannot be negative' }, { status: 400 });
    }

    // Prepare update data
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.type !== undefined) updateData.type = data.type;
    if (data.capacity !== undefined) updateData.capacity = data.capacity;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.amenities !== undefined) updateData.amenities = data.amenities;
    if (data.hourly_rate !== undefined) updateData.hourly_rate = parseFloat(data.hourly_rate);
    if (data.daily_rate !== undefined) updateData.daily_rate = parseFloat(data.daily_rate);
    if (data.is_active !== undefined) updateData.is_active = data.is_active ? 1 : 0;
    if (data.maintenance_status !== undefined) updateData.maintenance_status = data.maintenance_status;

    const success = dbService.boats.update(id, updateData);

    if (!success) {
      return NextResponse.json({ error: 'Boat not found or no changes made' }, { status: 404 });
    }

    // Get updated boat
    const updatedBoat = dbService.boats.getById(id);
    return NextResponse.json(updatedBoat);
  } catch (error) {
    console.error('Error updating boat:', error);
    return NextResponse.json(
      { error: 'Failed to update boat' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/boats/[id] - Delete boat
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const id = parseInt(params.id);
    
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid boat ID' }, { status: 400 });
    }

    // Check if boat exists
    const boat = dbService.boats.getById(id);
    if (!boat) {
      return NextResponse.json({ error: 'Boat not found' }, { status: 404 });
    }

    // TODO: Add validation to check if boat has active bookings/schedules
    // For now, just delete the boat
    const success = dbService.boats.delete(id);

    if (!success) {
      return NextResponse.json({ error: 'Failed to delete boat' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Boat deleted successfully' });
  } catch (error) {
    console.error('Error deleting boat:', error);
    return NextResponse.json(
      { error: 'Failed to delete boat' },
      { status: 500 }
    );
  }
}