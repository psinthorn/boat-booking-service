import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { query } from '../../../../lib/db';

// Define interface for revenue data
interface RevenueData {
  date: string;
  revenue: string | number;
  bookings: string | number;
}

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.role) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has finance permissions
    const userRole = session.user.role;
    if (!['SUPER_ADMIN', 'FINANCE'].includes(userRole)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '7days';

    // Determine date range
    let days = 7;
    switch (range) {
      case '30days':
        days = 30;
        break;
      case '90days':
        days = 90;
        break;
      default:
        days = 7;
    }

    // Query revenue data grouped by date
    const result = await query(`
      SELECT 
        DATE(b.created_at) as date,
        COALESCE(SUM(CASE WHEN b.payment_status = 'PAID' THEN b.total_amount ELSE 0 END), 0) as revenue,
        COUNT(*) as bookings
      FROM bookings b
      WHERE DATE(b.created_at) >= DATE('now', '-${days} days')
      GROUP BY DATE(b.created_at)
      ORDER BY DATE(b.created_at)
    `);

    // Fill in missing dates with zero values
    const chartData = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const existingData = result.rows.find((row: RevenueData) => row.date === dateStr);
      chartData.push({
        date: dateStr,
        revenue: existingData ? parseFloat(existingData.revenue.toString()) : 0,
        bookings: existingData ? parseInt(existingData.bookings.toString()) : 0
      });
    }

    return NextResponse.json(chartData);

  } catch (error) {
    console.error('Revenue chart API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch revenue data' },
      { status: 500 }
    );
  }
}