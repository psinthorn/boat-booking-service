import { NextRequest, NextResponse } from 'next/server';
import { enhancedTourService } from '@/lib/services/enhancedTourService';

export async function GET() {
  try {
    const categories = await enhancedTourService.getAllCategories();
    
    // Add tour count for each category
    const categoriesWithCounts = await Promise.all(
      categories.map(async (category) => {
        const tours = await enhancedTourService.getTourItemsByCategory(category.id);
        return {
          ...category,
          tour_count: tours.length
        };
      })
    );

    return NextResponse.json(categoriesWithCounts);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Validate required fields
    if (!data.name) {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400 }
      );
    }

    // Generate slug if not provided
    if (!data.slug) {
      data.slug = data.name.toLowerCase()
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');
    }

    const newCategory = await enhancedTourService.createCategory(data);

    return NextResponse.json({
      success: true,
      category: newCategory
    });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}