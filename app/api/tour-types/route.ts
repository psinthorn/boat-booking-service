import { NextRequest, NextResponse } from 'next/server';
import dbService from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') !== 'false'; // Default to true
    
    const tourTypes = activeOnly 
      ? dbService.tourTypes.getActive()
      : dbService.tourTypes.getAll();

    return NextResponse.json({
      success: true,
      data: tourTypes,
      count: tourTypes.length
    });

  } catch (error) {
    console.error('Error fetching tour types:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tour types' },
      { status: 500 }
    );
  }
}