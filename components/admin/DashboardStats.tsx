'use client';

import { Calendar, DollarSign, Users, MapPin, TrendingUp, TrendingDown } from 'lucide-react';

interface DashboardStatsProps {
  stats: {
    totalBookings: number;
    totalRevenue: number;
    activeCustomers: number;
    upcomingTours: number;
  };
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  const statsData = [
    {
      name: 'Total Bookings',
      stat: stats.totalBookings.toLocaleString(),
      previousStat: '12', // This would come from previous period comparison
      change: '12%',
      changeType: 'increase',
      icon: Calendar,
      color: 'bg-blue-500'
    },
    {
      name: 'Total Revenue',
      stat: `$${stats.totalRevenue.toLocaleString()}`,
      previousStat: '$8,200',
      change: '8.2%',
      changeType: 'increase',
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      name: 'Active Customers',
      stat: stats.activeCustomers.toLocaleString(),
      previousStat: '18',
      change: '3.1%',
      changeType: 'decrease',
      icon: Users,
      color: 'bg-purple-500'
    },
    {
      name: 'Upcoming Tours',
      stat: stats.upcomingTours.toLocaleString(),
      previousStat: '24',
      change: '5.4%',
      changeType: 'increase',
      icon: MapPin,
      color: 'bg-orange-500'
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {statsData.map((item) => (
        <div key={item.name} className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className={`${item.color} p-3 rounded-md`}>
                  <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">{item.name}</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">{item.stat}</div>
                    <div className="ml-2 flex items-baseline text-sm font-semibold">
                      {item.changeType === 'increase' ? (
                        <TrendingUp className="self-center flex-shrink-0 h-4 w-4 text-green-500" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="self-center flex-shrink-0 h-4 w-4 text-red-500" aria-hidden="true" />
                      )}
                      <span
                        className={`ml-1 ${
                          item.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {item.change}
                      </span>
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-5 py-3">
            <div className="text-sm">
              <span className="font-medium text-gray-500">From previous month</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}