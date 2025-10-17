'use client';

import { useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';

export default function RevenueChart() {
  // Mock data - in real app, this would come from props or API
  const [timeframe, setTimeframe] = useState('7d');
  
  const mockData = {
    '7d': {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      data: [1200, 1900, 3000, 500, 2000, 3000, 4500],
      total: 16100,
      change: '+12.5%'
    },
    '30d': {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      data: [12000, 19000, 15000, 22000],
      total: 68000,
      change: '+8.2%'
    },
    '90d': {
      labels: ['Jan', 'Feb', 'Mar'],
      data: [45000, 52000, 68000],
      total: 165000,
      change: '+15.3%'
    }
  };

  const currentData = mockData[timeframe as keyof typeof mockData];
  const maxValue = Math.max(...currentData.data);

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Revenue Overview</h3>
            <div className="flex items-center mt-2">
              <span className="text-2xl font-bold text-gray-900">
                ${currentData.total.toLocaleString()}
              </span>
              <span className="ml-2 flex items-center text-sm font-semibold text-green-600">
                <TrendingUp className="h-4 w-4 mr-1" />
                {currentData.change}
              </span>
            </div>
          </div>
          <div className="flex space-x-2">
            {[
              { key: '7d', label: '7 days' },
              { key: '30d', label: '30 days' },
              { key: '90d', label: '90 days' }
            ].map((option) => (
              <button
                key={option.key}
                onClick={() => setTimeframe(option.key)}
                className={`px-3 py-1 text-sm font-medium rounded-md ${
                  timeframe === option.key
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Simple bar chart using CSS */}
        <div className="mt-6">
          <div className="flex items-end space-x-2 h-40">
            {currentData.data.map((value, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full flex flex-col justify-end h-32">
                  <div
                    className="w-full bg-blue-500 rounded-t-sm"
                    style={{
                      height: `${(value / maxValue) * 100}%`,
                      minHeight: '8px'
                    }}
                  />
                </div>
                <div className="mt-2 text-xs text-gray-500 text-center">
                  {currentData.labels[index]}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary stats */}
        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-gray-200 pt-4">
          <div className="text-center">
            <p className="text-2xl font-semibold text-gray-900">
              ${Math.round(currentData.total / currentData.data.length).toLocaleString()}
            </p>
            <p className="text-sm text-gray-500">Avg per period</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold text-gray-900">
              ${Math.max(...currentData.data).toLocaleString()}
            </p>
            <p className="text-sm text-gray-500">Peak day</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold text-gray-900">
              {currentData.data.filter(d => d > 0).length}
            </p>
            <p className="text-sm text-gray-500">Active days</p>
          </div>
        </div>
      </div>
    </div>
  );
}