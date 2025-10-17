import { NextRequest, NextResponse } from 'next/server';
import { enhancedTourService } from '@/lib/services/enhancedTourService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('category');
    const featured = searchParams.get('featured');
    const limit = searchParams.get('limit');

    let tours: any[];

    if (featured === 'true') {
      tours = await enhancedTourService.getFeaturedTourItems();
    } else if (categoryId) {
      tours = await enhancedTourService.getTourItemsByCategory(parseInt(categoryId));
    } else {
      tours = await enhancedTourService.getAllTourItems(limit ? parseInt(limit) : undefined);
    }

    // Transform the data to match what the admin tours page expects
    const transformedTours = tours.map((tour: any) => ({
      id: tour.id,
      title: tour.name || tour.title,
      slug: tour.slug,
      category_name: tour.category_name || 'Uncategorized',
      short_description: tour.short_description || '',
      duration_hours: Math.round((tour.duration_minutes || 0) / 60 * 10) / 10,
      max_participants: tour.max_capacity || 0,
      base_price: tour.base_price || 0,
      status: tour.is_active ? 'active' : 'inactive',
      featured: tour.is_featured || false,
      created_at: tour.created_at
    }));

    return NextResponse.json(transformedTours);
  } catch (error) {
    console.error('Error fetching tour items:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tour items' },
      { status: 500 }
    );
  }
}

// POST - Create new tour item
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Validate required fields
    const requiredFields = ['name', 'slug', 'category_id', 'short_description', 'base_price', 'duration_minutes', 'max_capacity', 'min_capacity'];
    for (const field of requiredFields) {
      if (!data[field] && data[field] !== 0) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    // Create tour item
    const tourItem = await enhancedTourService.createTourItem(data);
    
    return NextResponse.json({
      success: true,
      message: 'Tour item created successfully',
      data: tourItem
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating tour item:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create tour item' },
      { status: 500 }
    );
  }
}