'use client';

import Link from 'next/link';

interface Tour {
  id: number;
  tour_name: string;
  boat_name: string;
  departure_date: string;
  departure_time: string;
  available_seats: number;
  booked_count: number;
  price_per_seat: number;
  status: string;
}

interface UpcomingToursProps {
  tours: Tour[];
  permissions: {
    canViewRevenue: boolean;
    canManageInventory: boolean;
    canManageBookings: boolean;
    canViewReports: boolean;
  };
}

export default function UpcomingTours({ tours, permissions }: UpcomingToursProps) {
  const getAvailabilityColor = (available: number, total: number) => {
    const percentage = (available / total) * 100;
    if (percentage <= 20) return 'text-red-600 bg-red-100';
    if (percentage <= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">Upcoming Tours</h2>
        {permissions.canManageInventory && (
          <Link
            href="/admin/inventory"
            className="text-sm text-blue-600 hover:text-blue-500 font-medium"
          >
            Manage inventory →
          </Link>
        )}
      </div>
      
      {tours.length === 0 ? (
        <div className="p-6 text-center text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <p className="mt-2">No upcoming tours scheduled</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {tours.map((tour) => {
            const totalSeats = tour.available_seats + tour.booked_count;
            const availabilityPercentage = (tour.available_seats / totalSeats) * 100;
            
            return (
              <div key={tour.id} className="p-6 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900 mb-1">
                      {tour.tour_name}
                    </h3>
                    <p className="text-sm text-gray-500 mb-2">
                      {tour.boat_name} • {tour.departure_date} at {tour.departure_time}
                    </p>
                    
                    {/* Availability Bar */}
                    <div className="mb-2">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Availability</span>
                        <span>{tour.available_seats}/{totalSeats} seats</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            availabilityPercentage <= 20 ? 'bg-red-500' :
                            availabilityPercentage <= 50 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${availabilityPercentage}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex space-x-4 text-sm text-gray-500">
                        <span>Booked: {tour.booked_count}</span>
                        {permissions.canViewRevenue && (
                          <span>Price: ${tour.price_per_seat}</span>
                        )}
                      </div>
                      
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getAvailabilityColor(tour.available_seats, totalSeats)}`}>
                        {tour.available_seats === 0 ? 'Sold Out' : 
                         availabilityPercentage <= 20 ? 'Almost Full' :
                         availabilityPercentage <= 50 ? 'Filling Up' : 'Available'}
                      </span>
                    </div>
                  </div>
                  
                  {permissions.canManageInventory && (
                    <div className="ml-4">
                      <Link
                        href={`/admin/inventory/tours/${tour.id}`}
                        className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                      >
                        Edit
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {tours.length > 0 && permissions.canManageInventory && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
          <Link
            href="/admin/inventory/tours/new"
            className="text-sm text-blue-600 hover:text-blue-500 font-medium"
          >
            + Add new tour schedule
          </Link>
        </div>
      )}
    </div>
  );
}