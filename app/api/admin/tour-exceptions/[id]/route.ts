import { NextRequest, NextResponse } from 'next/server';
import { tourScheduleExceptionService } from '@/lib/services/dbService';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const success = tourScheduleExceptionService.delete(id);
    
    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Tour exception not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Tour exception deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting tour exception:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete tour exception' },
      { status: 500 }
    );
  }
}