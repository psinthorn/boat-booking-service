'use client';

import { Clock, User, CreditCard, Calendar, AlertCircle } from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'booking' | 'payment' | 'cancellation' | 'review';
  title: string;
  description: string;
  timestamp: string;
  user?: string;
  amount?: number;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'booking':
      return <Calendar className="h-5 w-5 text-blue-500" />;
    case 'payment':
      return <CreditCard className="h-5 w-5 text-green-500" />;
    case 'cancellation':
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    case 'review':
      return <User className="h-5 w-5 text-yellow-500" />;
    default:
      return <Clock className="h-5 w-5 text-gray-500" />;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'booking':
      return 'bg-blue-50 border-blue-200';
    case 'payment':
      return 'bg-green-50 border-green-200';
    case 'cancellation':
      return 'bg-red-50 border-red-200';
    case 'review':
      return 'bg-yellow-50 border-yellow-200';
    default:
      return 'bg-gray-50 border-gray-200';
  }
};

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          <button className="text-sm font-medium text-blue-600 hover:text-blue-500">
            View all
          </button>
        </div>

        <div className="flow-root">
          <ul className="-mb-8">
            {activities.map((activity, activityIdx) => (
              <li key={activity.id}>
                <div className="relative pb-8">
                  {activityIdx !== activities.length - 1 ? (
                    <span
                      className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200"
                      aria-hidden="true"
                    />
                  ) : null}
                  <div className="relative flex items-start space-x-3">
                    <div className="relative">
                      <div className={`
                        flex h-10 w-10 items-center justify-center rounded-full border-2 
                        ${getActivityColor(activity.type)}
                      `}>
                        {getActivityIcon(activity.type)}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div>
                        <div className="text-sm">
                          <span className="font-medium text-gray-900">
                            {activity.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm text-gray-500">
                          {activity.description}
                        </p>
                        {activity.user && (
                          <p className="mt-0.5 text-xs text-gray-400">
                            by {activity.user}
                          </p>
                        )}
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="h-3 w-3 mr-1" />
                          {activity.timestamp}
                        </div>
                        {activity.amount && (
                          <span className="text-sm font-medium text-green-600">
                            ${activity.amount.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {activities.length === 0 && (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-sm text-gray-500">No recent activity</p>
            <p className="text-xs text-gray-400 mt-1">
              Recent bookings and activities will appear here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}