import { NextRequest, NextResponse } from 'next/server';
import { recurringTourPatternService } from '@/lib/services/dbService';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const pattern = recurringTourPatternService.getById(id);
    
    if (!pattern) {
      return NextResponse.json(
        { success: false, error: 'Recurring pattern not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: pattern });
  } catch (error) {
    console.error('Error fetching recurring pattern:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch recurring pattern' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const data = await request.json();
    
    const success = recurringTourPatternService.update(id, data);
    
    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Recurring pattern not found or no changes made' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Recurring pattern updated successfully' 
    });
  } catch (error) {
    console.error('Error updating recurring pattern:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update recurring pattern' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const success = recurringTourPatternService.delete(id);
    
    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Recurring pattern not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Recurring pattern deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting recurring pattern:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete recurring pattern' },
      { status: 500 }
    );
  }
}