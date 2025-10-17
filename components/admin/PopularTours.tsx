'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Star, Users, DollarSign } from 'lucide-react';

interface PopularToursProps {
  tours: any[];
}

export default function PopularTours({ tours }: PopularToursProps) {
  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Popular Tours</h3>
          <Link
            href="/admin/tours"
            className="text-sm font-medium text-blue-600 hover:text-blue-500"
          >
            Manage tours
          </Link>
        </div>

        <div className="space-y-4">
          {tours.map((tour, index) => (
            <div key={tour.name} className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="relative h-12 w-12 rounded-lg overflow-hidden">
                  {tour.featured_image ? (
                    <Image
                      src={tour.featured_image}
                      alt={tour.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                      <Star className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {tour.name}
                </p>
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 mr-1" />
                    {tour.booking_count} bookings
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <DollarSign className="h-4 w-4 mr-1" />
                    ${Math.round(tour.avg_booking_value || 0)} avg
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end">
                <span className="text-lg font-semibold text-gray-900">
                  #{index + 1}
                </span>
                <span className="text-sm font-medium text-green-600">
                  ${(tour.total_revenue || 0).toLocaleString()}
                </span>
              </div>
            </div>
          ))}

          {tours.length === 0 && (
            <div className="text-center py-8">
              <Star className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-sm text-gray-500">No booking data available yet</p>
              <p className="text-xs text-gray-400 mt-1">
                Popular tours will appear here once you have bookings
              </p>
            </div>
          )}
        </div>

        {tours.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {tours.reduce((sum, tour) => sum + (tour.booking_count || 0), 0)}
                </p>
                <p className="text-sm text-gray-500">Total bookings</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  ${tours.reduce((sum, tour) => sum + (tour.total_revenue || 0), 0).toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">Total revenue</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}