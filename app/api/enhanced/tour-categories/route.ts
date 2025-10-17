import { NextRequest, NextResponse } from 'next/server';
import { enhancedTourService } from '@/lib/services/enhancedTourService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const featured = searchParams.get('featured');

    let categories;

    if (featured === 'true') {
      categories = await enhancedTourService.getFeaturedCategories();
    } else {
      categories = await enhancedTourService.getAllCategories();
    }

    return NextResponse.json({
      success: true,
      data: categories,
      count: categories.length
    });
  } catch (error) {
    console.error('Error fetching tour categories:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tour categories' },
      { status: 500 }
    );
  }
}