'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { PermissionGate } from '@/components/admin/PermissionGate';
import WeatherWidget from '../../../components/weather/WeatherWidget';
import { 
  Cloud, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Wind,
  Waves,
  Thermometer,
  Eye,
  Droplets,
  Sun,
  RefreshCw,
  CheckCircle,
  XCircle,
  Calendar,
  Users,
  Settings,
  Download,
  Bell
} from 'lucide-react';

interface WeatherDashboardData {
  current: any;
  forecast: any[];
  marine: any;
  alerts: any[];
  tourSuitability: {
    overall: string;
    score: number;
    factors: any;
    recommendations: string[];
    warnings: string[];
  };
  operationalStatus: {
    toursOperational: boolean;
    restrictedTours: string[];
    cancelledTours: string[];
    upcomingDecisions: Array<{
      time: string;
      tours: string[];
      reason: string;
    }>;
  };
  todaysBookings: Array<{
    id: string;
    tourName: string;
    time: string;
    guests: number;
    status: 'confirmed' | 'at-risk' | 'cancelled';
  }>;
}

export default function AdminWeatherDashboard() {
  const [weatherData, setWeatherData] = useState<WeatherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    fetchWeatherData();
    
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(fetchWeatherData, 5 * 60 * 1000); // 5 minutes
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      
      // Fetch weather data and simulate operational data
      const [weatherResponse] = await Promise.all([
        fetch('/api/weather'),
        // In production, these would be real API calls:
        // fetch('/api/admin/tour-operations'),
        // fetch('/api/admin/bookings/today'),
      ]);
      
      const weatherResult = await weatherResponse.json();
      
      if (weatherResult.success) {
        // Simulate operational data based on weather conditions
        const simulatedData = {
          ...weatherResult.data,
          operationalStatus: simulateOperationalStatus(weatherResult.data),
          todaysBookings: simulateTodaysBookings(weatherResult.data)
        };
        
        setWeatherData(simulatedData);
        setLastRefresh(new Date());
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const simulateOperationalStatus = (weather: any) => {
    const score = weather.tourSuitability?.score || 70;
    const windSpeed = weather.current?.wind?.speed || 10;
    
    return {
      toursOperational: score >= 50,
      restrictedTours: score < 70 ? ['Private Charters', 'Deep Sea Fishing'] : [],
      cancelledTours: score < 40 ? ['Sunset Cruise', 'Snorkeling Adventure'] : [],
      upcomingDecisions: windSpeed > 15 ? [
        {
          time: '2:00 PM',
          tours: ['Evening Dolphin Watch'],
          reason: 'High wind conditions expected'
        }
      ] : []
    };
  };

  const simulateTodaysBookings = (weather: any) => {
    const score = weather.tourSuitability?.score || 70;
    
    return [
      {
        id: '1',
        tourName: 'Morning Island Explorer',
        time: '8:00 AM',
        guests: 12,
        status: score >= 70 ? 'confirmed' : 'at-risk'
      },
      {
        id: '2',
        tourName: 'Sunset Island Adventure',
        time: '6:00 PM',
        guests: 8,
        status: score >= 50 ? 'confirmed' : score >= 30 ? 'at-risk' : 'cancelled'
      },
      {
        id: '3',
        tourName: 'Deep Sea Fishing',
        time: '9:00 AM',
        guests: 6,
        status: score >= 60 ? 'confirmed' : 'at-risk'
      }
    ] as const;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-100';
      case 'at-risk': return 'text-yellow-600 bg-yellow-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return CheckCircle;
      case 'at-risk': return AlertTriangle;
      case 'cancelled': return XCircle;
      default: return CheckCircle;
    }
  };

  if (loading && !weatherData) {
    return (
      <PermissionGate permissions={["view_dashboard"]}>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-3 text-lg text-gray-600">Loading weather dashboard...</span>
          </div>
        </div>
      </PermissionGate>
    );
  }

  return (
    <AdminLayout>
      <PermissionGate permissions={["view_dashboard"]}>
        <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Dashboard Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Weather Operations Dashboard</h1>
            <p className="text-gray-600 mt-1">Monitor marine conditions and tour operations</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoRefresh"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="autoRefresh" className="text-sm text-gray-600">
                Auto-refresh (5min)
              </label>
            </div>
            
            <button
              onClick={fetchWeatherData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Status Overview */}
        {weatherData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${weatherData.operationalStatus.toursOperational ? 'bg-green-100' : 'bg-red-100'}`}>
                  {weatherData.operationalStatus.toursOperational ? (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-600" />
                  )}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Tour Operations</p>
                  <p className={`text-2xl font-bold ${weatherData.operationalStatus.toursOperational ? 'text-green-600' : 'text-red-600'}`}>
                    {weatherData.operationalStatus.toursOperational ? 'OPERATIONAL' : 'RESTRICTED'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-blue-100">
                  <Thermometer className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Conditions Score</p>
                  <p className="text-2xl font-bold text-gray-900">{weatherData.tourSuitability?.score || 0}/100</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-yellow-100">
                  <AlertTriangle className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                  <p className="text-2xl font-bold text-gray-900">{weatherData.alerts?.length || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-purple-100">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Today's Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">{weatherData.todaysBookings?.length || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weather Widget */}
          <div className="lg:col-span-2">
            <WeatherWidget
              showForecast={true}
              showMarineConditions={true}
              showTourSuitability={true}
              showLocationSelector={true}
              showDateRangeSelector={true}
              defaultLocationId="koh-samui"
              defaultStartDate={new Date()}
              defaultEndDate={new Date(Date.now() + 24 * 60 * 60 * 1000)}
              className="h-full"
            />
          </div>

          {/* Operations Panel */}
          <div className="space-y-6">
            {/* Today's Bookings */}
            {weatherData && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  Today's Tours
                </h3>
                <div className="space-y-3">
                  {weatherData.todaysBookings.map((booking) => {
                    const StatusIcon = getStatusIcon(booking.status);
                    return (
                      <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{booking.tourName}</div>
                          <div className="text-sm text-gray-500">{booking.time} • {booking.guests} guests</div>
                        </div>
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          <StatusIcon className="h-3 w-3" />
                          {booking.status}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Operational Alerts */}
            {weatherData && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Bell className="h-5 w-5 text-yellow-600" />
                  Operational Status
                </h3>
                
                <div className="space-y-4">
                  {weatherData.operationalStatus.restrictedTours.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-yellow-700 mb-2">Restricted Tours:</div>
                      <ul className="text-sm text-yellow-600 space-y-1">
                        {weatherData.operationalStatus.restrictedTours.map((tour, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <AlertTriangle className="h-3 w-3" />
                            {tour}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {weatherData.operationalStatus.cancelledTours.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-red-700 mb-2">Cancelled Tours:</div>
                      <ul className="text-sm text-red-600 space-y-1">
                        {weatherData.operationalStatus.cancelledTours.map((tour, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <XCircle className="h-3 w-3" />
                            {tour}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {weatherData.operationalStatus.upcomingDecisions.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-blue-700 mb-2">Upcoming Decisions:</div>
                      <div className="space-y-2">
                        {weatherData.operationalStatus.upcomingDecisions.map((decision, index) => (
                          <div key={index} className="bg-blue-50 p-3 rounded-lg">
                            <div className="text-sm font-medium text-blue-900">{decision.time}</div>
                            <div className="text-sm text-blue-700">{decision.tours.join(', ')}</div>
                            <div className="text-xs text-blue-600">{decision.reason}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {weatherData.operationalStatus.restrictedTours.length === 0 && 
                   weatherData.operationalStatus.cancelledTours.length === 0 && 
                   weatherData.operationalStatus.upcomingDecisions.length === 0 && (
                    <div className="text-center py-4">
                      <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <div className="text-sm text-green-600 font-medium">All tours operational</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Settings className="h-5 w-5 text-gray-600" />
                Quick Actions
              </h3>
              <div className="space-y-3">
                <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
                  Send Weather Alert to Staff
                </button>
                <button className="w-full bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm">
                  Update Tour Availability
                </button>
                <button className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm flex items-center justify-center gap-2">
                  <Download className="h-4 w-4" />
                  Export Weather Report
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Weather Analytics */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Weather Analytics & History</h2>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Weather Analytics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">--</div>
                <div className="text-sm text-gray-600">Total Readings</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">--</div>
                <div className="text-sm text-gray-600">Active Alerts</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">--</div>
                <div className="text-sm text-gray-600">Avg Suitability</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">--</div>
                <div className="text-sm text-gray-600">Data Points</div>
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-500 text-center">
              Analytics will be available once weather data collection is enabled
            </div>
          </div>
        </div>

        {/* Last Updated */}
        {weatherData && (
          <div className="text-center text-sm text-gray-500">
            Last updated: {lastRefresh.toLocaleString()}
          </div>
        )}
      </div>
    </PermissionGate>
  </AdminLayout>
  );
}