import { NextRequest, NextResponse } from 'next/server';
import { enhancedTourService } from '@/lib/services/enhancedTourService';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    const tour = await enhancedTourService.getTourItemBySlug(slug);
    
    if (!tour) {
      return NextResponse.json(
        { error: 'Tour not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(tour);
  } catch (error) {
    console.error('Error fetching tour:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tour' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    const data = await request.json();

    // First get the current tour to get its ID
    const currentTour = await enhancedTourService.getTourItemBySlug(slug);
    if (!currentTour) {
      return NextResponse.json(
        { error: 'Tour not found' },
        { status: 404 }
      );
    }

    // Update the tour with the current ID
    const updatedTour = await enhancedTourService.updateTourItem(currentTour.id, data);

    return NextResponse.json({
      success: true,
      tour: updatedTour
    });
  } catch (error) {
    console.error('Error updating tour:', error);
    return NextResponse.json(
      { error: 'Failed to update tour' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    // First get the current tour to get its ID
    const currentTour = await enhancedTourService.getTourItemBySlug(slug);
    if (!currentTour) {
      return NextResponse.json(
        { error: 'Tour not found' },
        { status: 404 }
      );
    }

    // Delete the tour
    await enhancedTourService.deleteTourItem(currentTour.id);

    return NextResponse.json({
      success: true,
      message: 'Tour deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting tour:', error);
    return NextResponse.json(
      { error: 'Failed to delete tour' },
      { status: 500 }
    );
  }
}