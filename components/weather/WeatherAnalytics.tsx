'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  CloudRain, 
  Wind, 
  Waves, 
  Eye,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
  Activity
} from 'lucide-react';

interface WeatherStats {
  total_readings: number;
  avg_temperature: number;
  avg_wind_speed: number;
  avg_wave_height: number;
  avg_suitability: number;
  excellent_days: number;
  good_days: number;
  fair_days: number;
  poor_days: number;
  unsafe_days: number;
}

interface AlertStats {
  total_alerts: number;
  minor_alerts: number;
  moderate_alerts: number;
  severe_alerts: number;
  extreme_alerts: number;
  auto_resolved_alerts: number;
  avg_tours_affected: number;
  avg_duration_hours: number;
}

interface WeatherHistoryItem {
  id: number;
  weather_timestamp: string;
  temperature: number;
  wind_speed: number;
  wave_height: number;
  tour_conditions: string;
  tour_suitability_score: number;
}

interface ActiveAlert {
  id: number;
  title: string;
  message: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  condition_type: string;
  triggered_at: string;
  status: string;
  tours_affected: number;
}

export default function WeatherAnalytics({ location = 'default' }: { location?: string }) {
  const [weatherStats, setWeatherStats] = useState<WeatherStats | null>(null);
  const [alertStats, setAlertStats] = useState<AlertStats | null>(null);
  const [history, setHistory] = useState<WeatherHistoryItem[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([]);
  const [timeRange, setTimeRange] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [location, timeRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Fetch statistics
      const statsResponse = await fetch(`/api/weather/advanced?action=stats&location=${location}&days=${timeRange}`);
      const statsData = await statsResponse.json();
      setWeatherStats(statsData.weather);
      setAlertStats(statsData.alerts);

      // Fetch recent history
      const historyResponse = await fetch(`/api/weather/advanced?action=history&location=${location}&days=7`);
      const historyData = await historyResponse.json();
      setHistory(historyData.history || []);

      // Fetch active alerts
      const alertsResponse = await fetch(`/api/weather/advanced?action=alerts&location=${location}`);
      const alertsData = await alertsResponse.json();
      setActiveAlerts(alertsData.alerts || []);

    } catch (error) {
      console.error('Failed to fetch weather analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = async (alertId: number) => {
    try {
      await fetch('/api/weather/advanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resolve', alertId })
      });
      fetchAnalytics(); // Refresh data
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'extreme': return 'bg-red-600 text-white';
      case 'severe': return 'bg-red-500 text-white';
      case 'moderate': return 'bg-yellow-500 text-white';
      case 'minor': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getConditionIcon = (condition: string) => {
    switch (condition) {
      case 'excellent': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'good': return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'fair': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'poor': return <XCircle className="h-4 w-4 text-orange-600" />;
      case 'unsafe': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex gap-2">
        <span className="text-sm font-medium text-gray-700 py-2">Time Range:</span>
        {[7, 30, 90].map(days => (
          <Button
            key={days}
            variant={timeRange === days ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeRange(days)}
          >
            {days} days
          </Button>
        ))}
      </div>

      {/* Weather Statistics */}
      {weatherStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-700 flex items-center">
                <Activity className="h-4 w-4 mr-1" />
                Total Readings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{weatherStats.total_readings}</div>
              <p className="text-sm text-gray-600">Weather data points</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-700 flex items-center">
                <BarChart3 className="h-4 w-4 mr-1" />
                Avg Suitability
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{weatherStats.avg_suitability?.toFixed(1)}%</div>
              <p className="text-sm text-gray-600">Tour suitability score</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-700 flex items-center">
                <Wind className="h-4 w-4 mr-1" />
                Avg Wind Speed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{weatherStats.avg_wind_speed?.toFixed(1)} m/s</div>
              <p className="text-sm text-gray-600">Average conditions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-700 flex items-center">
                <Waves className="h-4 w-4 mr-1" />
                Avg Wave Height
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{weatherStats.avg_wave_height?.toFixed(1)}m</div>
              <p className="text-sm text-gray-600">Sea conditions</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Condition Distribution */}
      {weatherStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Tour Condition Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{weatherStats.excellent_days}</div>
                <Badge variant="outline" className="text-green-600 border-green-600">Excellent</Badge>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{weatherStats.good_days}</div>
                <Badge variant="outline" className="text-blue-600 border-blue-600">Good</Badge>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{weatherStats.fair_days}</div>
                <Badge variant="outline" className="text-yellow-600 border-yellow-600">Fair</Badge>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{weatherStats.poor_days}</div>
                <Badge variant="outline" className="text-orange-600 border-orange-600">Poor</Badge>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{weatherStats.unsafe_days}</div>
                <Badge variant="outline" className="text-red-600 border-red-600">Unsafe</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alert Statistics */}
      {alertStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Alert Summary ({timeRange} days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-lg font-semibold">{alertStats.total_alerts}</div>
                <div className="text-sm text-gray-600">Total Alerts</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-red-600">{alertStats.severe_alerts + alertStats.extreme_alerts}</div>
                <div className="text-sm text-gray-600">Critical Alerts</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{alertStats.auto_resolved_alerts}</div>
                <div className="text-sm text-gray-600">Auto-Resolved</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{alertStats.avg_duration_hours?.toFixed(1)}h</div>
                <div className="text-sm text-gray-600">Avg Duration</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Alerts */}
      {activeAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Active Alerts ({activeAlerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeAlerts.map(alert => (
                <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={getSeverityColor(alert.severity)}>
                        {alert.severity.toUpperCase()}
                      </Badge>
                      <span className="font-medium">{alert.title}</span>
                    </div>
                    <p className="text-sm text-gray-600">{alert.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span>Type: {alert.condition_type}</span>
                      <span>Triggered: {new Date(alert.triggered_at).toLocaleString()}</span>
                      <span>Tours Affected: {alert.tours_affected}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resolveAlert(alert.id)}
                    >
                      Resolve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Weather History */}
      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Recent Weather History (7 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {history.slice(0, 10).map(record => (
                <div key={record.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                  <div className="flex items-center gap-3">
                    {getConditionIcon(record.tour_conditions)}
                    <div>
                      <div className="text-sm font-medium">
                        {new Date(record.weather_timestamp).toLocaleDateString()} {new Date(record.weather_timestamp).toLocaleTimeString()}
                      </div>
                      <div className="text-xs text-gray-600">
                        {record.temperature}°C, Wind: {record.wind_speed}m/s, Waves: {record.wave_height}m
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`${getConditionIcon(record.tour_conditions)} border-current`}>
                      {record.tour_conditions}
                    </Badge>
                    <span className="text-sm font-medium">{record.tour_suitability_score}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}