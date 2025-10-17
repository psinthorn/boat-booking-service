'use client';

import { useState, useEffect } from 'react';

interface ChartData {
  date: string;
  revenue: number;
  bookings: number;
}

export default function RevenueChart() {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7days');

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const response = await fetch(`/api/admin/revenue-chart?range=${timeRange}`);
        if (response.ok) {
          const data = await response.json();
          setChartData(data);
        }
      } catch (error) {
        console.error('Failed to fetch chart data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [timeRange]);

  const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1);
  const maxBookings = Math.max(...chartData.map(d => d.bookings), 1);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-medium text-gray-900">Revenue Overview</h2>
        <select 
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="7days">Last 7 Days</option>
          <option value="30days">Last 30 Days</option>
          <option value="90days">Last 90 Days</option>
        </select>
      </div>

      {chartData.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="mt-2">No revenue data available</p>
          </div>
        </div>
      ) : (
        <div>
          {/* Chart Area */}
          <div className="relative h-64 mb-4">
            <div className="absolute inset-0 flex items-end justify-between px-2">
              {chartData.map((data, index) => (
                <div key={index} className="flex flex-col items-center w-full mx-1">
                  {/* Revenue Bar */}
                  <div 
                    className="bg-blue-500 rounded-t w-full min-h-[4px] hover:bg-blue-600 transition-colors relative group"
                    style={{ height: `${(data.revenue / maxRevenue) * 100}%` }}
                  >
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      ${data.revenue.toFixed(2)}
                      <br />
                      {data.bookings} bookings
                    </div>
                  </div>
                  
                  {/* Date Label */}
                  <div className="mt-2 text-xs text-gray-500 transform -rotate-45 origin-top-left">
                    {new Date(data.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legend and Summary */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                ${chartData.reduce((sum, d) => sum + d.revenue, 0).toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">Total Revenue</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {chartData.reduce((sum, d) => sum + d.bookings, 0)}
              </div>
              <div className="text-sm text-gray-500">Total Bookings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                ${chartData.length > 0 ? (chartData.reduce((sum, d) => sum + d.revenue, 0) / chartData.reduce((sum, d) => sum + d.bookings, 0) || 0).toFixed(2) : '0.00'}
              </div>
              <div className="text-sm text-gray-500">Avg. per Booking</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}