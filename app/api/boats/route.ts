import { NextRequest, NextResponse } from 'next/server';
import dbService from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeRates = searchParams.get('includeRates') === 'true';
    
    // Get all active boats
    const boats = dbService.boats.getActive();
    
    // Filter out sensitive information and format response
    const publicBoats = boats.map(boat => ({
      id: boat.id,
      name: boat.name,
      type: boat.type,
      capacity: boat.capacity,
      description: boat.description,
      amenities: boat.amenities,
      ...(includeRates && {
        hourly_rate: boat.hourly_rate,
        daily_rate: boat.daily_rate
      }),
      maintenance_status: boat.maintenance_status
    }));

    return NextResponse.json({
      success: true,
      data: publicBoats,
      count: publicBoats.length
    });

  } catch (error) {
    console.error('Error fetching boats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch boats' },
      { status: 500 }
    );
  }
}