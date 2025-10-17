'use client';

import { useState, useEffect } from 'react';
import { THAILAND_TOURISM_LOCATIONS, ThailandLocation } from '../../lib/config/thailandLocations';
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  Wind, 
  Waves, 
  Thermometer, 
  Eye,
  Droplets,
  Compass,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Calendar,
  Clock,
  MapPin,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface WeatherWidgetProps {
  showForecast?: boolean;
  showMarineConditions?: boolean;
  showTourSuitability?: boolean;
  showLocationSelector?: boolean;
  showDateRangeSelector?: boolean;
  compact?: boolean;
  className?: string;
  defaultLocationId?: string;
  defaultStartDate?: Date;
  defaultEndDate?: Date;
}

interface WeatherData {
  current: {
    weather: Array<{
      main: string;
      description: string;
      icon: string;
    }>;
    main: {
      temp: number;
      feels_like: number;
      humidity: number;
      pressure: number;
    };
    wind: {
      speed: number;
      deg: number;
      gust?: number;
    };
    visibility: number;
    sys: {
      sunrise: number;
      sunset: number;
    };
  };
  forecast: Array<{
    dt: number;
    main: {
      temp: number;
      temp_min: number;
      temp_max: number;
      humidity: number;
    };
    weather: Array<{
      main: string;
      description: string;
      icon: string;
    }>;
    wind: {
      speed: number;
      deg?: number;
      gust?: number;
    };
    pop: number;
    visibility?: number;
  }>;
  marine: {
    waves: {
      height: number;
      direction: number;
      period: number;
    };
    tide: {
      high: string;
      low: string;
    };
    uv: number;
    waterTemp?: number;
  };
  alerts: Array<{
    title: string;
    description: string;
    severity: string;
  }>;
  tourSuitability: {
    overall: 'excellent' | 'good' | 'fair' | 'poor' | 'unsafe';
    score: number;
    factors: {
      windSpeed: number;
      waveHeight: number;
      visibility: number;
      precipitation: number;
      temperature: number;
    };
    recommendations: string[];
    warnings: string[];
  };
  location: ThailandLocation;
  lastUpdated: string;
}

const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  showForecast = true,
  showMarineConditions = true,
  showTourSuitability = true,
  showLocationSelector = false,
  showDateRangeSelector = false,
  compact = false,
  className = '',
  defaultLocationId = 'koh-samui',
  defaultStartDate = new Date(),
  defaultEndDate = new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
}) => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [selectedLocationId, setSelectedLocationId] = useState(defaultLocationId);
  const [startDate, setStartDate] = useState<Date>(defaultStartDate);
  const [endDate, setEndDate] = useState<Date>(defaultEndDate);
  const [expandedDays, setExpandedDays] = useState<Date[]>([]); // For third detailed view
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Thailand locations reference
  const thailandLocations = THAILAND_TOURISM_LOCATIONS;

  useEffect(() => {
    fetchWeatherData();
  }, [selectedLocationId, startDate, endDate]);
    
  useEffect(() => {
    // Refresh weather data every 10 minutes
    const interval = setInterval(fetchWeatherData, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Calculate days between start and end date
      const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const response = await fetch(`/api/weather?locationId=${selectedLocationId}&days=${daysDiff}&startDate=${startDate.toISOString()}`);
      const result = await response.json();
      
      if (result.success) {
        setWeatherData(result.data);
        setLastRefresh(new Date());
      } else {
        setError(result.message || 'Failed to load weather data');
      }
    } catch (err) {
      setError('Unable to connect to weather service');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationChange = (locationId: string) => {
    setSelectedLocationId(locationId);
  };

  const handleDateRangeChange = (start: Date, end: Date) => {
    // Validate dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    
    if (start < today) {
      start = today;
    }
    if (end > maxDate) {
      end = maxDate;
    }
    if (end < start) {
      end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    }
    
    setStartDate(start);
    setEndDate(end);
    setExpandedDays([]); // Reset expanded days when range changes
  };

  const handleDayExpand = (date: Date) => {
    const dateStr = date.toDateString();
    if (expandedDays.some(d => d.toDateString() === dateStr)) {
      // Remove from expanded if already expanded
      setExpandedDays(expandedDays.filter(d => d.toDateString() !== dateStr));
    } else {
      // Add to expanded (max 1 additional expanded day for third view)
      setExpandedDays([date]);
    }
  };

  const getWeatherIcon = (iconCode: string, main: string) => {
    if (main.toLowerCase().includes('rain')) return CloudRain;
    if (main.toLowerCase().includes('cloud')) return Cloud;
    return Sun;
  };

  const getSuitabilityColor = (overall: string) => {
    switch (overall) {
      case 'excellent': return 'text-green-600 bg-green-100';
      case 'good': return 'text-blue-600 bg-blue-100';
      case 'fair': return 'text-yellow-600 bg-yellow-100';
      case 'poor': return 'text-orange-600 bg-orange-100';
      case 'unsafe': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const calculateDayScore = (day: any) => {
    const tempScore = day.main.temp >= 25 && day.main.temp <= 35 ? 100 : 70;
    const windScore = day.wind.speed <= 10 ? 100 : day.wind.speed <= 15 ? 80 : 50;
    const rainScore = day.pop <= 0.3 ? 100 : day.pop <= 0.6 ? 70 : 40;
    return Math.round((tempScore + windScore + rainScore) / 3);
  };

  const getDaysBetweenDates = (start: Date, end: Date) => {
    const days = [];
    const current = new Date(start);
    while (current <= end) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  const formatDateString = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center h-32">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading weather data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="text-center">
          <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
          <p className="text-red-600 font-medium">Weather Unavailable</p>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <button
            onClick={fetchWeatherData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!weatherData) return null;

  const WeatherIcon = getWeatherIcon(
    weatherData.current.weather[0]?.icon,
    weatherData.current.weather[0]?.main
  );

  if (compact) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-4 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <WeatherIcon className="h-8 w-8 text-blue-600" />
            <div>
              <div className="text-xl font-bold text-gray-900">
                {Math.round(weatherData.current.main.temp)}°F
              </div>
              <div className="text-sm text-gray-500">
                {weatherData.current.weather[0]?.description}
              </div>
            </div>
          </div>
          
          {showTourSuitability && weatherData.tourSuitability && (
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getSuitabilityColor(weatherData.tourSuitability.overall)}`}>
              {weatherData.tourSuitability.overall.toUpperCase()}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Cloud className="h-6 w-6 text-blue-600" />
          Marine Weather
        </h3>
        <button
          onClick={fetchWeatherData}
          className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          title="Refresh weather data"
        >
          <RefreshCw className="h-5 w-5" />
        </button>
      </div>

      {/* Location Selector and Date Range Controls */}
      {(showLocationSelector || showDateRangeSelector) && (
        <div className="mb-6 space-y-4">
          {/* Current Location Display */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="h-4 w-4" />
            <span>{thailandLocations.find(loc => loc.id === selectedLocationId)?.name}</span>
          </div>

          {showLocationSelector && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Location
              </label>
              <select
                value={selectedLocationId}
                onChange={(e) => handleLocationChange(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                {thailandLocations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name} - {location.region}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showDateRangeSelector && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Range
              </label>
              <div className="relative">
                <button
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  className="w-full p-3 text-left border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white hover:bg-gray-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>
                      {formatDateString(startDate)} - {formatDateString(endDate)}
                    </span>
                  </div>
                  {showDatePicker ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                
                {showDatePicker && (
                  <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                        <input
                          type="date"
                          value={startDate.toISOString().split('T')[0]}
                          min={new Date().toISOString().split('T')[0]}
                          max={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                          onChange={(e) => {
                            const newStart = new Date(e.target.value);
                            if (newStart > endDate) {
                              handleDateRangeChange(newStart, new Date(newStart.getTime() + 24 * 60 * 60 * 1000));
                            } else {
                              handleDateRangeChange(newStart, endDate);
                            }
                          }}
                          className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
                        <input
                          type="date"
                          value={endDate.toISOString().split('T')[0]}
                          min={startDate.toISOString().split('T')[0]}
                          max={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                          onChange={(e) => handleDateRangeChange(startDate, new Date(e.target.value))}
                          className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>Future dates only (max 30 days)</span>
                      <button
                        onClick={() => setShowDatePicker(false)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Current Weather */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <WeatherIcon className="h-12 w-12 text-blue-600" />
            <div>
              <div className="text-3xl font-bold text-gray-900">
                {Math.round(weatherData.current.main.temp)}°F
              </div>
              <div className="text-gray-600 capitalize">
                {weatherData.current.weather[0]?.description}
              </div>
              <div className="text-sm text-gray-500">
                Feels like {Math.round(weatherData.current.main.feels_like)}°F
              </div>
            </div>
          </div>

          {/* Current Conditions Grid */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-gray-500" />
              <span>{Math.round(weatherData.current.wind.speed)} mph</span>
            </div>
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-gray-500" />
              <span>{weatherData.current.main.humidity}%</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-gray-500" />
              <span>{Math.round(weatherData.current.visibility / 1609)} mi</span>
            </div>
            <div className="flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-gray-500" />
              <span>{Math.round(weatherData.current.main.pressure / 33.864)} inHg</span>
            </div>
          </div>
        </div>

        {/* Sunrise/Sunset */}
        <div className="flex justify-between text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Sunrise: {formatTime(weatherData.current.sys.sunrise)}
          </div>
          <div className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4" />
            Sunset: {formatTime(weatherData.current.sys.sunset)}
          </div>
        </div>
      </div>

      {/* Marine Conditions */}
      {showMarineConditions && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Waves className="h-5 w-5 text-blue-600" />
            Marine Conditions
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <Waves className="h-5 w-5 text-blue-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-gray-900">
                {weatherData.marine.waves.height.toFixed(1)}'
              </div>
              <div className="text-xs text-gray-600">Wave Height</div>
            </div>
            
            <div className="bg-teal-50 rounded-lg p-3 text-center">
              <Compass className="h-5 w-5 text-teal-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-gray-900">
                {weatherData.marine.waves.direction}°
              </div>
              <div className="text-xs text-gray-600">Wave Direction</div>
            </div>
            
            <div className="bg-indigo-50 rounded-lg p-3 text-center">
              <Clock className="h-5 w-5 text-indigo-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-gray-900">
                {weatherData.marine.waves.period}s
              </div>
              <div className="text-xs text-gray-600">Wave Period</div>
            </div>
            
            {weatherData.marine.waterTemp && (
              <div className="bg-cyan-50 rounded-lg p-3 text-center">
                <Thermometer className="h-5 w-5 text-cyan-600 mx-auto mb-1" />
                <div className="text-lg font-bold text-gray-900">
                  {Math.round(weatherData.marine.waterTemp)}°F
                </div>
                <div className="text-xs text-gray-600">Water Temp</div>
              </div>
            )}
          </div>

          {/* Tide Information */}
          <div className="mt-4 bg-gray-50 rounded-lg p-3">
            <div className="flex justify-between text-sm">
              <div>
                <span className="font-medium text-gray-700">High Tide:</span>
                <span className="ml-2 text-gray-900">{weatherData.marine.tide.high}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Low Tide:</span>
                <span className="ml-2 text-gray-900">{weatherData.marine.tide.low}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tour Suitability */}
      {showTourSuitability && weatherData.tourSuitability && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-3">
            Tour Conditions
          </h4>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className={`px-4 py-2 rounded-full font-medium ${getSuitabilityColor(weatherData.tourSuitability.overall)}`}>
                {weatherData.tourSuitability.overall.toUpperCase()} CONDITIONS
              </div>
              <div className="text-2xl font-bold text-center">
                {weatherData.tourSuitability.score}/100
              </div>
            </div>

            {/* Condition Factors */}
            {weatherData.tourSuitability.factors && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
                {Object.entries(weatherData.tourSuitability.factors).map(([key, value]) => (
                <div key={key} className="text-center">
                  <div className="text-sm font-medium text-gray-600 capitalize mb-1">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div className={`text-lg font-bold ${value >= 70 ? 'text-green-600' : value >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {Math.round(value)}
                  </div>
                </div>
              ))}
            </div>

            )}

            {/* Recommendations */}
            {weatherData.tourSuitability.recommendations && weatherData.tourSuitability.recommendations.length > 0 && (
              <div className="mb-3">
                <div className="text-sm font-medium text-green-700 mb-1">Recommendations:</div>
                <ul className="text-sm text-green-600 space-y-1">
                  {weatherData.tourSuitability.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start gap-1">
                      <span>•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Warnings */}
            {weatherData.tourSuitability.warnings && weatherData.tourSuitability.warnings.length > 0 && (
              <div>
                <div className="text-sm font-medium text-red-700 mb-1">Warnings:</div>
                <ul className="text-sm text-red-600 space-y-1">
                  {weatherData.tourSuitability.warnings.map((warning, index) => (
                    <li key={index} className="flex items-start gap-1">
                      <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <span>{warning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Date Range Forecast */}
      {showForecast && weatherData.forecast && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            Weather Forecast ({formatDateString(startDate)} - {formatDateString(endDate)})
          </h4>
          
          {(() => {
            const allDays = getDaysBetweenDates(startDate, endDate);
            const detailedDays = allDays.slice(0, 2); // First 2 days in detailed view
            const compactDays = allDays.slice(2); // Remaining days in compact view
            
            return (
              <>
                {/* Detailed View for First 2 Days */}
                <div className="space-y-4 mb-6">
                  {detailedDays.map((date, index) => {
                    const dayData = weatherData.forecast[index];
                    if (!dayData) return null;
                    
                    const DayIcon = getWeatherIcon(dayData.weather[0]?.icon, dayData.weather[0]?.main);
                    const dayLabel = index === 0 ? 'Today' : 'Tomorrow';
                    
                    return (
                      <div key={date.toDateString()} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                        {/* Day Header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="text-lg font-bold text-gray-900">
                              {dayLabel}
                            </div>
                            <div className="text-sm text-gray-600">
                              {formatDateString(date)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <DayIcon className="h-6 w-6 text-blue-600" />
                            <span className="text-sm font-medium text-gray-700">
                              {dayData.weather[0]?.description}
                            </span>
                          </div>
                        </div>

                        {/* Weather Metrics Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {/* Temperature */}
                          <div className="bg-red-50 rounded-lg p-3 text-center">
                            <Thermometer className="h-4 w-4 text-red-600 mx-auto mb-1" />
                            <div className="text-lg font-bold text-gray-900">
                              {Math.round(dayData.main.temp)}°C
                            </div>
                            <div className="text-xs text-gray-600">
                              {Math.round(dayData.main.temp_min)}° - {Math.round(dayData.main.temp_max)}°
                            </div>
                            <div className="text-xs text-gray-500">Temperature</div>
                          </div>

                          {/* Wind */}
                          <div className="bg-blue-50 rounded-lg p-3 text-center">
                            <Wind className="h-4 w-4 text-blue-600 mx-auto mb-1" />
                            <div className="text-lg font-bold text-gray-900">
                              {Math.round(dayData.wind.speed)} m/s
                            </div>
                            <div className="text-xs text-gray-600">
                              {dayData.wind.deg ? `${dayData.wind.deg}° ` : ''}{dayData.wind.gust ? `Gust: ${Math.round(dayData.wind.gust)}` : ''}
                            </div>
                            <div className="text-xs text-gray-500">Wind</div>
                          </div>

                          {/* Precipitation */}
                          <div className="bg-cyan-50 rounded-lg p-3 text-center">
                            <CloudRain className="h-4 w-4 text-cyan-600 mx-auto mb-1" />
                            <div className="text-lg font-bold text-gray-900">
                              {Math.round(dayData.pop * 100)}%
                            </div>
                            <div className="text-xs text-gray-600">
                              Chance of rain
                            </div>
                            <div className="text-xs text-gray-500">Precipitation</div>
                          </div>

                          {/* Humidity */}
                          <div className="bg-green-50 rounded-lg p-3 text-center">
                            <Droplets className="h-4 w-4 text-green-600 mx-auto mb-1" />
                            <div className="text-lg font-bold text-gray-900">
                              {dayData.main.humidity || 0}%
                            </div>
                            <div className="text-xs text-gray-600">
                              Relative humidity
                            </div>
                            <div className="text-xs text-gray-500">Humidity</div>
                          </div>

                          {/* Visibility (if available) */}
                          {dayData.visibility && (
                            <div className="bg-purple-50 rounded-lg p-3 text-center">
                              <Eye className="h-4 w-4 text-purple-600 mx-auto mb-1" />
                              <div className="text-lg font-bold text-gray-900">
                                {(dayData.visibility / 1000).toFixed(1)} km
                              </div>
                              <div className="text-xs text-gray-500">Visibility</div>
                            </div>
                          )}
                        </div>

                        {/* Tour Suitability for this day */}
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">Tour Conditions:</span>
                            <div className="flex items-center gap-2">
                              {(() => {
                                const score = calculateDayScore(dayData);
                                const suitability = score >= 90 ? 'excellent' : 
                                                  score >= 75 ? 'good' : 
                                                  score >= 60 ? 'fair' : 'poor';
                                
                                return (
                                  <>
                                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${getSuitabilityColor(suitability)}`}>
                                      {suitability.toUpperCase()}
                                    </div>
                                    <span className="text-sm text-gray-600">{score}/100</span>
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Compact Calendar View for Remaining Days */}
                {compactDays.length > 0 && (
                  <div>
                    <h5 className="text-md font-medium text-gray-800 mb-3">Extended Forecast</h5>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                      {compactDays.map((date, index) => {
                        const dayIndex = index + 2; // Offset by 2 for the detailed days
                        const dayData = weatherData.forecast[dayIndex];
                        if (!dayData) return null;
                        
                        const DayIcon = getWeatherIcon(dayData.weather[0]?.icon, dayData.weather[0]?.main);
                        const score = calculateDayScore(dayData);
                        const isExpanded = expandedDays.some(d => d.toDateString() === date.toDateString());
                        
                        return (
                          <button
                            key={date.toDateString()}
                            onClick={() => handleDayExpand(date)}
                            className={`p-3 border-2 rounded-lg text-center hover:shadow-md transition-all ${
                              getScoreColor(score)
                            } ${isExpanded ? 'ring-2 ring-blue-500' : ''}`}
                          >
                            <div className="text-xs font-medium text-gray-700 mb-1">
                              {formatDateString(date)}
                            </div>
                            <DayIcon className="h-5 w-5 mx-auto mb-1" />
                            <div className="text-sm font-bold">
                              {Math.round(dayData.main.temp)}°C
                            </div>
                            <div className="text-xs mt-1">
                              Score: {score}
                            </div>
                            <div className="text-xs text-gray-600">
                              Click for details
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Expanded Day Details (Third Detailed View) */}
                {expandedDays.map((expandedDate) => {
                  const dayIndex = allDays.findIndex(d => d.toDateString() === expandedDate.toDateString());
                  const dayData = weatherData.forecast[dayIndex];
                  if (!dayData) return null;
                  
                  const DayIcon = getWeatherIcon(dayData.weather[0]?.icon, dayData.weather[0]?.main);
                  
                  return (
                    <div key={expandedDate.toDateString()} className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="text-lg font-bold text-gray-900">
                            {formatDateString(expandedDate)}
                          </div>
                          <div className="text-sm text-blue-600 font-medium">
                            Detailed View
                          </div>
                        </div>
                        <button
                          onClick={() => handleDayExpand(expandedDate)}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                      </div>
                      
                      {/* Same detailed metrics as the first 2 days */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-red-50 rounded-lg p-3 text-center">
                          <Thermometer className="h-4 w-4 text-red-600 mx-auto mb-1" />
                          <div className="text-lg font-bold text-gray-900">
                            {Math.round(dayData.main.temp)}°C
                          </div>
                          <div className="text-xs text-gray-600">
                            {Math.round(dayData.main.temp_min)}° - {Math.round(dayData.main.temp_max)}°
                          </div>
                          <div className="text-xs text-gray-500">Temperature</div>
                        </div>
                        <div className="bg-blue-50 rounded-lg p-3 text-center">
                          <Wind className="h-4 w-4 text-blue-600 mx-auto mb-1" />
                          <div className="text-lg font-bold text-gray-900">
                            {Math.round(dayData.wind.speed)} m/s
                          </div>
                          <div className="text-xs text-gray-500">Wind</div>
                        </div>
                        <div className="bg-cyan-50 rounded-lg p-3 text-center">
                          <CloudRain className="h-4 w-4 text-cyan-600 mx-auto mb-1" />
                          <div className="text-lg font-bold text-gray-900">
                            {Math.round(dayData.pop * 100)}%
                          </div>
                          <div className="text-xs text-gray-500">Precipitation</div>
                        </div>
                        <div className="bg-green-50 rounded-lg p-3 text-center">
                          <Droplets className="h-4 w-4 text-green-600 mx-auto mb-1" />
                          <div className="text-lg font-bold text-gray-900">
                            {dayData.main.humidity || 0}%
                          </div>
                          <div className="text-xs text-gray-500">Humidity</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </>
            );
          })()}
        </div>
      )}

      {/* Weather Alerts */}
      {weatherData.alerts && weatherData.alerts.length > 0 && (
        <div className="mb-4">
          <h4 className="text-lg font-semibold text-red-700 mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Weather Alerts
          </h4>
          <div className="space-y-2">
            {weatherData.alerts.map((alert, index) => (
              <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="font-medium text-red-800">{alert.title}</div>
                <div className="text-sm text-red-600 mt-1">{alert.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Updated */}
      <div className="text-xs text-gray-500 text-center">
        Last updated: {lastRefresh.toLocaleTimeString()}
      </div>
    </div>
  );
};

export default WeatherWidget;