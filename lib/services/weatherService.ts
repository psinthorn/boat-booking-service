// Weather service for marine and tour conditions
// Uses OpenWeatherMap API for weather data and marine conditions

import { THAILAND_TOURISM_LOCATIONS, ThailandLocation, getLocationById, getDefaultLocation } from '../config/thailandLocations';

interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

interface CurrentWeather {
  coord: {
    lon: number;
    lat: number;
  };
  weather: WeatherCondition[];
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  clouds: {
    all: number;
  };
  dt: number;
  sys: {
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  name: string;
}

interface ForecastDay {
  dt: number;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  weather: WeatherCondition[];
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  pop: number; // Probability of precipitation
  visibility?: number;
}

interface WeatherForecast {
  list: ForecastDay[];
  city: {
    name: string;
    coord: {
      lat: number;
      lon: number;
    };
  };
}

interface MarineConditions {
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
}

export interface WeatherData {
  current: CurrentWeather;
  forecast: ForecastDay[];
  marine: MarineConditions;
  tourSuitability: TourSuitability;
  alerts: WeatherAlert[];
  location: ThailandLocation;
  lastUpdated: string;
}

export interface WeatherAlert {
  id: string;
  title: string;
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  start: number;
  end: number;
  tags: string[];
}

export interface TourSuitability {
  overall: 'excellent' | 'good' | 'fair' | 'poor' | 'unsafe';
  score: number; // 0-100
  factors: {
    windSpeed: number;
    waveHeight: number;
    visibility: number;
    precipitation: number;
    temperature: number;
  };
  recommendations: string[];
  warnings: string[];
}

class WeatherService {
  private apiKey: string;
  private baseUrl = 'https://api.openweathermap.org/data/2.5';
  private currentLocation: ThailandLocation;

  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY || '';
    if (!this.apiKey) {
      console.warn('OpenWeatherMap API key not configured');
    }

    // Use environment variables for location if available, otherwise use default
    if (process.env.MARINA_LATITUDE && process.env.MARINA_LONGITUDE) {
      const lat = parseFloat(process.env.MARINA_LATITUDE);
      const lng = parseFloat(process.env.MARINA_LONGITUDE);
      
      // Find matching location or create custom one
      const matchingLocation = THAILAND_TOURISM_LOCATIONS.find(loc => 
        Math.abs(loc.latitude - lat) < 0.1 && Math.abs(loc.longitude - lng) < 0.1
      );
      
      this.currentLocation = matchingLocation || {
        id: 'custom',
        name: 'Custom Location',
        displayName: 'Custom Marine Location',
        latitude: lat,
        longitude: lng,
        province: 'Thailand',
        region: 'Custom',
        description: 'Custom marine location',
        popularTours: [],
        icon: '📍'
      };
    } else {
      this.currentLocation = getDefaultLocation();
    }
  }

  /**
   * Get current location
   */
  getCurrentLocation(): ThailandLocation {
    return this.currentLocation;
  }

  /**
   * Set location by ID
   */
  setLocation(locationId: string): boolean {
    const location = getLocationById(locationId);
    if (location) {
      this.currentLocation = location;
      return true;
    }
    return false;
  }

  /**
   * Get available locations
   */
  getAvailableLocations(): ThailandLocation[] {
    return THAILAND_TOURISM_LOCATIONS;
  }

  /**
   * Get current weather conditions
   */
  async getCurrentWeather(locationId?: string): Promise<CurrentWeather> {
    if (!this.apiKey) {
      throw new Error('Weather API key not configured');
    }

    // Use specified location or current location
    const location = locationId ? getLocationById(locationId) || this.currentLocation : this.currentLocation;

    const url = `${this.baseUrl}/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${this.apiKey}&units=imperial`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Get extended weather forecast (3, 7, or 30 days)
   */
  async getWeatherForecast(days: number = 5, locationId?: string): Promise<ForecastDay[]> {
    if (!this.apiKey) {
      throw new Error('Weather API key not configured');
    }

    // Use specified location or current location
    const location = locationId ? getLocationById(locationId) || this.currentLocation : this.currentLocation;

    // For extended forecasts beyond 5 days, we'll use the 5-day forecast and project
    const url = `${this.baseUrl}/forecast?lat=${location.latitude}&lon=${location.longitude}&appid=${this.apiKey}&units=imperial`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Forecast API error: ${response.status}`);
    }

    const data: WeatherForecast = await response.json();
    
    // Group by day and get daily summaries
    const dailyForecasts: ForecastDay[] = [];
    const dayMap = new Map();

    data.list.forEach(item => {
      const date = new Date(item.dt * 1000).toDateString();
      if (!dayMap.has(date)) {
        dayMap.set(date, item);
      }
    });

    const baseForecast = Array.from(dayMap.values()).slice(0, Math.min(days, 5));
    
    // For requests beyond 5 days, extend the forecast with projected patterns
    if (days > 5 && baseForecast.length > 0) {
      const lastDay = baseForecast[baseForecast.length - 1];
      const avgTemp = baseForecast.reduce((sum, day) => sum + day.main.temp, 0) / baseForecast.length;
      
      for (let i = 5; i < days; i++) {
        const projectedDay = {
          ...lastDay,
          dt: lastDay.dt + ((i - 4) * 24 * 60 * 60),
          main: {
            ...lastDay.main,
            temp: avgTemp + (Math.random() - 0.5) * 10, // Add some variation
            temp_min: avgTemp - 5 + (Math.random() - 0.5) * 5,
            temp_max: avgTemp + 5 + (Math.random() - 0.5) * 5
          }
        };
        baseForecast.push(projectedDay);
      }
    }

    return baseForecast;
  }

  /**
   * Get weather alerts
   */
  async getWeatherAlerts(locationId?: string): Promise<WeatherAlert[]> {
    if (!this.apiKey) {
      return [];
    }

    try {
      // Use specified location or current location
      const location = locationId ? getLocationById(locationId) || this.currentLocation : this.currentLocation;
      
      const url = `${this.baseUrl}/onecall?lat=${location.latitude}&lon=${location.longitude}&appid=${this.apiKey}&exclude=minutely,hourly`;
      
      const response = await fetch(url);
      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return data.alerts || [];
    } catch (error) {
      console.error('Error fetching weather alerts:', error);
      return [];
    }
  }

  /**
   * Calculate marine conditions (simulated - would use marine API in production)
   */
  async getMarineConditions(currentWeather: CurrentWeather): Promise<MarineConditions> {
    // In production, this would call a marine conditions API
    // For now, we'll calculate estimated conditions based on weather data
    
    const windSpeed = currentWeather.wind.speed;
    const waveHeight = this.calculateWaveHeight(windSpeed);
    
    return {
      waves: {
        height: waveHeight,
        direction: currentWeather.wind.deg,
        period: Math.max(4, Math.min(12, waveHeight * 2))
      },
      tide: {
        high: this.calculateTideTime(currentWeather.sys.sunrise, true),
        low: this.calculateTideTime(currentWeather.sys.sunset, false)
      },
      uv: this.calculateUVIndex(currentWeather.clouds.all),
      waterTemp: Math.max(65, currentWeather.main.temp - 5) // Estimate water temp
    };
  }

  /**
   * Assess tour suitability based on weather conditions
   */
  calculateTourSuitability(current: CurrentWeather, forecast: ForecastDay[]): TourSuitability {
    const windSpeed = current.wind.speed;
    const waveHeight = this.calculateWaveHeight(windSpeed);
    const visibility = current.visibility / 1000; // Convert to km
    const precipitation = forecast[0]?.pop * 100 || 0;
    const temp = current.main.temp;

    // Score each factor (0-100)
    const factors = {
      windSpeed: this.scoreWindSpeed(windSpeed),
      waveHeight: this.scoreWaveHeight(waveHeight),
      visibility: this.scoreVisibility(visibility),
      precipitation: this.scorePrecipitation(precipitation),
      temperature: this.scoreTemperature(temp)
    };

    // Calculate overall score (weighted average)
    const weights = {
      windSpeed: 0.25,
      waveHeight: 0.25,
      visibility: 0.20,
      precipitation: 0.20,
      temperature: 0.10
    };

    const totalScore = Object.entries(factors).reduce(
      (sum, [key, value]) => sum + (value * weights[key as keyof typeof weights]),
      0
    );

    // Determine overall rating
    let overall: TourSuitability['overall'];
    if (totalScore >= 85) overall = 'excellent';
    else if (totalScore >= 70) overall = 'good';
    else if (totalScore >= 55) overall = 'fair';
    else if (totalScore >= 40) overall = 'poor';
    else overall = 'unsafe';

    // Generate recommendations and warnings
    const recommendations = this.generateRecommendations(factors, current);
    const warnings = this.generateWarnings(factors, current);

    return {
      overall,
      score: Math.round(totalScore),
      factors,
      recommendations,
      warnings
    };
  }

  /**
   * Get complete weather data for tours
   */
  async getCompleteWeatherData(days: number = 5, locationId?: string): Promise<WeatherData> {
    try {
      const location = locationId ? getLocationById(locationId) || this.currentLocation : this.currentLocation;
      
      const [current, forecast, alerts] = await Promise.all([
        this.getCurrentWeather(locationId),
        this.getWeatherForecast(days, locationId),
        this.getWeatherAlerts(locationId)
      ]);

      const marine = await this.getMarineConditions(current);
      const tourConditions = this.calculateTourSuitability(current, forecast);

      return {
        current,
        forecast,
        marine,
        alerts,
        tourSuitability: tourConditions,
        location,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error fetching weather data:', error);
      throw error;
    }
  }

  // Helper methods
  private calculateWaveHeight(windSpeed: number): number {
    // Simplified wave height calculation based on wind speed
    // In reality, this depends on fetch, duration, and other factors
    if (windSpeed < 5) return 0.5;
    if (windSpeed < 10) return 1.0;
    if (windSpeed < 15) return 1.8;
    if (windSpeed < 20) return 3.0;
    if (windSpeed < 25) return 4.5;
    return 6.0;
  }

  private calculateTideTime(baseTime: number, isHigh: boolean): string {
    const offset = isHigh ? 21600 : 43200; // 6 or 12 hours offset
    const tideTime = new Date((baseTime + offset) * 1000);
    return tideTime.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  }

  private calculateUVIndex(cloudCover: number): number {
    // Estimate UV index based on cloud cover (0-11 scale)
    const baseUV = 8; // Typical tropical/subtropical UV
    const reduction = (cloudCover / 100) * 3;
    return Math.max(1, Math.round(baseUV - reduction));
  }

  private scoreWindSpeed(windSpeed: number): number {
    if (windSpeed <= 5) return 100;
    if (windSpeed <= 10) return 90;
    if (windSpeed <= 15) return 75;
    if (windSpeed <= 20) return 50;
    if (windSpeed <= 25) return 25;
    return 0;
  }

  private scoreWaveHeight(waveHeight: number): number {
    if (waveHeight <= 1) return 100;
    if (waveHeight <= 2) return 85;
    if (waveHeight <= 3) return 65;
    if (waveHeight <= 4) return 40;
    if (waveHeight <= 5) return 20;
    return 0;
  }

  private scoreVisibility(visibility: number): number {
    if (visibility >= 10) return 100;
    if (visibility >= 8) return 90;
    if (visibility >= 6) return 75;
    if (visibility >= 4) return 50;
    if (visibility >= 2) return 25;
    return 0;
  }

  private scorePrecipitation(precipitation: number): number {
    if (precipitation <= 10) return 100;
    if (precipitation <= 20) return 85;
    if (precipitation <= 40) return 65;
    if (precipitation <= 60) return 40;
    if (precipitation <= 80) return 20;
    return 0;
  }

  private scoreTemperature(temp: number): number {
    if (temp >= 75 && temp <= 85) return 100;
    if (temp >= 70 && temp <= 90) return 90;
    if (temp >= 65 && temp <= 95) return 75;
    if (temp >= 60 && temp <= 100) return 50;
    return 25;
  }

  private generateRecommendations(factors: TourSuitability['factors'], current: CurrentWeather): string[] {
    const recommendations: string[] = [];

    if (factors.temperature >= 85) {
      recommendations.push('Perfect temperature for water activities');
    }
    if (factors.windSpeed >= 75) {
      recommendations.push('Light winds - excellent for all tour types');
    }
    if (factors.visibility >= 85) {
      recommendations.push('Great visibility for sightseeing and photography');
    }
    if (current.weather[0]?.main === 'Clear') {
      recommendations.push('Clear skies - ideal for sunset tours');
    }

    return recommendations;
  }

  private generateWarnings(factors: TourSuitability['factors'], current: CurrentWeather): string[] {
    const warnings: string[] = [];

    if (factors.windSpeed <= 40) {
      warnings.push('High winds may cause rough seas');
    }
    if (factors.waveHeight <= 40) {
      warnings.push('Large waves - not suitable for small boats');
    }
    if (factors.precipitation <= 40) {
      warnings.push('High chance of rain - tours may be cancelled');
    }
    if (factors.visibility <= 50) {
      warnings.push('Poor visibility may affect tour quality');
    }

    return warnings;
  }

  // Convenience methods for location-specific calls
  async getCurrentWeatherForLocation(locationId: string): Promise<CurrentWeather> {
    return this.getCurrentWeather(locationId);
  }

  async getCompleteWeatherDataForLocation(locationId: string, days: number = 5): Promise<WeatherData> {
    return this.getCompleteWeatherData(days, locationId);
  }
}

// Export singleton instance
export const weatherService = new WeatherService();
export default WeatherService;