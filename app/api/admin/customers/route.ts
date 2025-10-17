// Customers API endpoint with CRUD operations
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbService from '@/lib/services/dbService';

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.role) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all customers
    const customers = dbService.customers.getAll();
    
    return NextResponse.json({
      success: true,
      data: customers
    });

  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.role) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate required fields
    if (!body.name) {
      return NextResponse.json({ error: 'Missing required field: name' }, { status: 400 });
    }

    // Create customer
    const customerId = dbService.customers.create({
      line_user_id: body.line_user_id,
      email: body.email,
      name: body.name,
      phone: body.phone,
      nationality: body.nationality,
      date_of_birth: body.date_of_birth,
      emergency_contact_name: body.emergency_contact_name,
      emergency_contact_phone: body.emergency_contact_phone,
      dietary_restrictions: body.dietary_restrictions,
      medical_conditions: body.medical_conditions
    });

    // Get the created customer
    const newCustomer = dbService.customers.getById(customerId);
    
    return NextResponse.json({
      success: true,
      data: newCustomer
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}