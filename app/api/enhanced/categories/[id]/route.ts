import { NextRequest, NextResponse } from 'next/server';
import { enhancedTourService } from '@/lib/services/enhancedTourService';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const category = await enhancedTourService.getCategoryById(parseInt(id));
    
    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Get tour count for this category
    const tours = await enhancedTourService.getTourItemsByCategory(category.id);
    
    return NextResponse.json({
      ...category,
      tour_count: tours.length,
      tours: tours
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      { error: 'Failed to fetch category' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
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

    const updatedCategory = await enhancedTourService.updateCategory(parseInt(id), data);

    return NextResponse.json({
      success: true,
      category: updatedCategory
    });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // Check if category has tours
    const tours = await enhancedTourService.getTourItemsByCategory(parseInt(id));
    if (tours.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category with associated tours' },
        { status: 400 }
      );
    }

    await enhancedTourService.deleteCategory(parseInt(id));

    return NextResponse.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}