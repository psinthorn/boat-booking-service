// Weather alerts and notification system
import { emailService } from './emailService';
import { weatherDb, WeatherDataRecord, WeatherAlertRecord } from './weatherDbService';

export interface WeatherAlert {
  id: string;
  title: string;
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  type: 'wind' | 'precipitation' | 'temperature' | 'visibility' | 'marine';
  start: number;
  end: number;
  affectedTours: string[];
  actions: AlertAction[];
  status: 'active' | 'resolved' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface AlertAction {
  type: 'cancel_tours' | 'restrict_tours' | 'notify_customers' | 'notify_staff' | 'reschedule';
  target: string[];
  message?: string;
  executed: boolean;
  executedAt?: string;
}

export interface AlertThresholds {
  wind: {
    advisory: number;    // 15 mph
    warning: number;     // 25 mph
    critical: number;    // 35 mph
  };
  waves: {
    advisory: number;    // 3 feet
    warning: number;     // 5 feet
    critical: number;    // 7 feet
  };
  visibility: {
    advisory: number;    // 2 miles
    warning: number;     // 1 mile
    critical: number;    // 0.5 miles
  };
  precipitation: {
    advisory: number;    // 40%
    warning: number;     // 70%
    critical: number;    // 90%
  };
}

class WeatherAlertsService {
  private static instance: WeatherAlertsService;
  private activeAlerts: Map<string, WeatherAlert> = new Map();
  private thresholds: AlertThresholds;

  constructor() {
    this.thresholds = {
      wind: {
        advisory: 15,
        warning: 25,
        critical: 35
      },
      waves: {
        advisory: 3,
        warning: 5,
        critical: 7
      },
      visibility: {
        advisory: 2,
        warning: 1,
        critical: 0.5
      },
      precipitation: {
        advisory: 40,
        warning: 70,
        critical: 90
      }
    };
  }

  static getInstance(): WeatherAlertsService {
    if (!WeatherAlertsService.instance) {
      WeatherAlertsService.instance = new WeatherAlertsService();
    }
    return WeatherAlertsService.instance;
  }

  /**
   * Process weather data and generate alerts
   */
  // Process weather data and trigger alerts
  async processWeatherData(weatherData: WeatherData, location: string): Promise<WeatherAlert[]> {
    const alerts: WeatherAlert[] = [];
    const timestamp = Date.now();
    
    // Store weather data in database first
    let weatherDataId: number | undefined;
    try {
      const weatherRecord: WeatherDataRecord = {
        location_name: location,
        latitude: weatherData.coord?.lat || 0,
        longitude: weatherData.coord?.lon || 0,
        temperature: weatherData.main?.temp,
        feels_like: weatherData.main?.feels_like,
        humidity: weatherData.main?.humidity,
        pressure: weatherData.main?.pressure,
        visibility: weatherData.visibility,
        weather_main: weatherData.weather?.[0]?.main,
        weather_description: weatherData.weather?.[0]?.description,
        weather_icon: weatherData.weather?.[0]?.icon,
        wind_speed: weatherData.wind?.speed,
        wind_direction: weatherData.wind?.deg,
        wind_gust: weatherData.wind?.gust,
        wave_height: weatherData.marine?.waveHeight,
        wave_period: weatherData.marine?.wavePeriod,
        wave_direction: weatherData.marine?.waveDirection,
        sea_temperature: weatherData.marine?.seaTemperature,
        uv_index: weatherData.uvi,
        precipitation_1h: weatherData.rain?.['1h'] || 0,
        precipitation_3h: weatherData.rain?.['3h'] || 0,
        tour_suitability_score: weatherData.tourSuitability?.score,
        tour_conditions: weatherData.tourSuitability?.level as any,
        weather_timestamp: new Date(weatherData.dt * 1000)
      };
      
      weatherDataId = await weatherDb.storeWeatherData(weatherRecord);
    } catch (error) {
      console.error('Failed to store weather data:', error);
    }
    
    // Wind speed alerts
    if (weatherData.wind?.speed !== undefined) {
      const windAlert = await this.checkWindConditions(weatherData.wind.speed, location, timestamp, weatherDataId);
      if (windAlert) alerts.push(windAlert);
    }

    // Wave height alerts (if available)
    if (weatherData.marine?.waveHeight !== undefined) {
      const waveAlert = await this.checkWaveConditions(weatherData.marine.waveHeight, location, timestamp, weatherDataId);
      if (waveAlert) alerts.push(waveAlert);
    }

    // Visibility alerts
    if (weatherData.visibility !== undefined) {
      const visibilityAlert = await this.checkVisibilityConditions(weatherData.visibility, location, timestamp, weatherDataId);
      if (visibilityAlert) alerts.push(visibilityAlert);
    }

    // Precipitation alerts
    if (weatherData.rain?.['1h'] !== undefined) {
      const rainAlert = await this.checkPrecipitationConditions(weatherData.rain['1h'], location, timestamp, weatherDataId);
      if (rainAlert) alerts.push(rainAlert);
    }

    // Process and handle alerts
    for (const alert of alerts) {
      await this.handleAlert(alert, location);
    }

    return alerts;
  }

  /**
   * Check wind conditions and generate alerts
   */
  private checkWindConditions(currentWeather: any): WeatherAlert | null {
    const windSpeed = currentWeather.wind?.speed || 0;
    const windGust = currentWeather.wind?.gust || windSpeed;
    
    let severity: WeatherAlert['severity'] | null = null;
    let affectedTours: string[] = [];

    if (windGust >= this.thresholds.wind.critical) {
      severity = 'extreme';
      affectedTours = ['all'];
    } else if (windGust >= this.thresholds.wind.warning) {
      severity = 'severe';
      affectedTours = ['small-boats', 'open-water', 'fishing'];
    } else if (windGust >= this.thresholds.wind.advisory) {
      severity = 'moderate';
      affectedTours = ['small-boats'];
    }

    if (!severity) return null;

    return {
      id: `wind-${Date.now()}`,
      title: `High Wind ${severity === 'extreme' ? 'Warning' : 'Advisory'}`,
      description: `Wind speeds of ${Math.round(windSpeed)} mph with gusts up to ${Math.round(windGust)} mph expected. Tours may be affected.`,
      severity,
      type: 'wind',
      start: Date.now(),
      end: Date.now() + (4 * 60 * 60 * 1000), // 4 hours
      affectedTours,
      actions: this.generateAlertActions(severity, affectedTours),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  /**
   * Check marine conditions
   */
  private checkMarineConditions(marineData: any): WeatherAlert | null {
    const waveHeight = marineData.waves?.height || 0;
    
    let severity: WeatherAlert['severity'] | null = null;
    let affectedTours: string[] = [];

    if (waveHeight >= this.thresholds.waves.critical) {
      severity = 'extreme';
      affectedTours = ['all'];
    } else if (waveHeight >= this.thresholds.waves.warning) {
      severity = 'severe';
      affectedTours = ['small-boats', 'open-water'];
    } else if (waveHeight >= this.thresholds.waves.advisory) {
      severity = 'moderate';
      affectedTours = ['small-boats'];
    }

    if (!severity) return null;

    return {
      id: `marine-${Date.now()}`,
      title: `High Seas Advisory`,
      description: `Wave heights of ${waveHeight.toFixed(1)} feet expected. Small craft should exercise caution.`,
      severity,
      type: 'marine',
      start: Date.now(),
      end: Date.now() + (6 * 60 * 60 * 1000), // 6 hours
      affectedTours,
      actions: this.generateAlertActions(severity, affectedTours),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  /**
   * Check visibility conditions
   */
  private checkVisibilityConditions(currentWeather: any): WeatherAlert | null {
    const visibility = (currentWeather.visibility || 10000) / 1609.34; // Convert to miles
    
    let severity: WeatherAlert['severity'] | null = null;
    let affectedTours: string[] = [];

    if (visibility <= this.thresholds.visibility.critical) {
      severity = 'extreme';
      affectedTours = ['all'];
    } else if (visibility <= this.thresholds.visibility.warning) {
      severity = 'severe';
      affectedTours = ['sightseeing', 'photography'];
    } else if (visibility <= this.thresholds.visibility.advisory) {
      severity = 'moderate';
      affectedTours = ['sightseeing'];
    }

    if (!severity) return null;

    return {
      id: `visibility-${Date.now()}`,
      title: `Low Visibility Advisory`,
      description: `Visibility reduced to ${visibility.toFixed(1)} miles. Navigation and sightseeing may be impacted.`,
      severity,
      type: 'visibility',
      start: Date.now(),
      end: Date.now() + (3 * 60 * 60 * 1000), // 3 hours
      affectedTours,
      actions: this.generateAlertActions(severity, affectedTours),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  /**
   * Check precipitation forecast
   */
  private checkPrecipitationForecast(forecast: any[]): WeatherAlert | null {
    if (!forecast || forecast.length === 0) return null;

    const nextHours = forecast.slice(0, 8); // Next 8 hours
    const maxPrecipitation = Math.max(...nextHours.map(f => (f.pop || 0) * 100));
    
    let severity: WeatherAlert['severity'] | null = null;
    let affectedTours: string[] = [];

    if (maxPrecipitation >= this.thresholds.precipitation.critical) {
      severity = 'severe';
      affectedTours = ['outdoor', 'sunset', 'sightseeing'];
    } else if (maxPrecipitation >= this.thresholds.precipitation.warning) {
      severity = 'moderate';
      affectedTours = ['sunset', 'photography'];
    } else if (maxPrecipitation >= this.thresholds.precipitation.advisory) {
      severity = 'minor';
      affectedTours = ['sunset'];
    }

    if (!severity) return null;

    return {
      id: `precipitation-${Date.now()}`,
      title: `Precipitation Expected`,
      description: `${Math.round(maxPrecipitation)}% chance of rain expected in the next 8 hours. Outdoor activities may be affected.`,
      severity,
      type: 'precipitation',
      start: Date.now(),
      end: Date.now() + (8 * 60 * 60 * 1000), // 8 hours
      affectedTours,
      actions: this.generateAlertActions(severity, affectedTours),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  /**
   * Process external weather service alerts
   */
  private processExternalAlerts(externalAlerts: any[]): WeatherAlert[] {
    return externalAlerts.map(alert => ({
      id: `external-${alert.id || Date.now()}`,
      title: alert.title || 'Weather Alert',
      description: alert.description || 'Official weather advisory in effect',
      severity: this.mapExternalSeverity(alert.severity),
      type: this.mapExternalType(alert.tags),
      start: alert.start * 1000,
      end: alert.end * 1000,
      affectedTours: ['all'], // External alerts affect all tours
      actions: this.generateAlertActions('severe', ['all']),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
  }

  /**
   * Generate appropriate actions for alert
   */
  private generateAlertActions(severity: WeatherAlert['severity'], affectedTours: string[]): AlertAction[] {
    const actions: AlertAction[] = [];

    // Always notify staff
    actions.push({
      type: 'notify_staff',
      target: ['operations', 'captains'],
      executed: false
    });

    switch (severity) {
      case 'extreme':
        actions.push({
          type: 'cancel_tours',
          target: affectedTours,
          executed: false
        });
        actions.push({
          type: 'notify_customers',
          target: affectedTours,
          message: 'Tour cancelled due to severe weather conditions. Full refund will be processed.',
          executed: false
        });
        break;

      case 'severe':
        actions.push({
          type: 'restrict_tours',
          target: affectedTours,
          executed: false
        });
        actions.push({
          type: 'notify_customers',
          target: affectedTours,
          message: 'Weather conditions may affect your tour. We will monitor and update you.',
          executed: false
        });
        break;

      case 'moderate':
        actions.push({
          type: 'notify_customers',
          target: affectedTours,
          message: 'Please check weather conditions. Tours are currently scheduled as planned.',
          executed: false
        });
        break;
    }

    return actions;
  }

  /**
   * Activate an alert and execute actions
   */
  private async activateAlert(alert: WeatherAlert): Promise<void> {
    // Check if similar alert already exists
    const existingAlert = Array.from(this.activeAlerts.values())
      .find(a => a.type === alert.type && a.severity === alert.severity);

    if (existingAlert) {
      // Update existing alert
      existingAlert.updatedAt = new Date().toISOString();
      existingAlert.end = Math.max(existingAlert.end, alert.end);
      return;
    }

    // Add new alert
    this.activeAlerts.set(alert.id, alert);

    // Execute actions
    for (const action of alert.actions) {
      await this.executeAlertAction(alert, action);
    }

    console.log(`Weather alert activated: ${alert.title}`);
  }

  /**
   * Execute a specific alert action
   */
  private async executeAlertAction(alert: WeatherAlert, action: AlertAction): Promise<void> {
    try {
      switch (action.type) {
        case 'notify_staff':
          await this.notifyStaff(alert);
          break;
        case 'notify_customers':
          await this.notifyCustomers(alert, action.message || '');
          break;
        case 'cancel_tours':
        case 'restrict_tours':
          await this.updateTourStatus(alert, action.type);
          break;
        case 'reschedule':
          await this.initiateTourReschedule(alert);
          break;
      }

      action.executed = true;
      action.executedAt = new Date().toISOString();
    } catch (error) {
      console.error(`Error executing alert action ${action.type}:`, error);
    }
  }

  /**
   * Send staff notification
   */
  private async notifyStaff(alert: WeatherAlert): Promise<void> {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) return;

    await emailService.sendEmail({
      to: adminEmail,
      subject: `Weather Alert: ${alert.title}`,
      html: this.generateStaffAlertEmail(alert)
    });
  }

  /**
   * Send customer notifications
   */
  private async notifyCustomers(alert: WeatherAlert, message: string): Promise<void> {
    // In production, this would query the database for affected bookings
    console.log(`Notifying customers about ${alert.title}: ${message}`);
    
    // TODO: Implement customer notification system
    // - Query database for today's bookings
    // - Filter by affected tour types
    // - Send email/SMS notifications
    // - Log notifications sent
  }

  /**
   * Update tour operational status
   */
  private async updateTourStatus(alert: WeatherAlert, action: 'cancel_tours' | 'restrict_tours'): Promise<void> {
    console.log(`${action} for tours:`, alert.affectedTours);
    
    // TODO: Implement tour status updates
    // - Update tour availability in database
    // - Notify booking system
    // - Log status changes
  }

  /**
   * Initiate tour rescheduling
   */
  private async initiateTourReschedule(alert: WeatherAlert): Promise<void> {
    console.log(`Initiating reschedule for tours:`, alert.affectedTours);
    
    // TODO: Implement rescheduling system
    // - Identify affected bookings
    // - Find alternative dates
    // - Send rescheduling options to customers
  }

  /**
   * Resolve expired alerts
   */
  private async resolveExpiredAlerts(currentWeatherData: any): Promise<void> {
    const now = Date.now();
    
    for (const [id, alert] of this.activeAlerts.entries()) {
      if (alert.end <= now || this.isAlertResolved(alert, currentWeatherData)) {
        alert.status = 'resolved';
        alert.updatedAt = new Date().toISOString();
        this.activeAlerts.delete(id);
        
        console.log(`Weather alert resolved: ${alert.title}`);
      }
    }
  }

  /**
   * Check if alert conditions are resolved
   */
  private isAlertResolved(alert: WeatherAlert, weatherData: any): boolean {
    switch (alert.type) {
      case 'wind':
        return (weatherData.current?.wind?.speed || 0) < this.thresholds.wind.advisory;
      case 'marine':
        return (weatherData.marine?.waves?.height || 0) < this.thresholds.waves.advisory;
      case 'visibility':
        const visibility = (weatherData.current?.visibility || 10000) / 1609.34;
        return visibility > this.thresholds.visibility.advisory;
      case 'precipitation':
        const forecast = weatherData.forecast?.slice(0, 4) || [];
        const maxPop = Math.max(...forecast.map((f: any) => (f.pop || 0) * 100));
        return maxPop < this.thresholds.precipitation.advisory;
      default:
        return false;
    }
  }

  /**
   * Generate staff alert email
   */
  private generateStaffAlertEmail(alert: WeatherAlert): string {
    return `
      <h2>Weather Alert: ${alert.title}</h2>
      <p><strong>Severity:</strong> ${alert.severity.toUpperCase()}</p>
      <p><strong>Description:</strong> ${alert.description}</p>
      <p><strong>Affected Tours:</strong> ${alert.affectedTours.join(', ')}</p>
      <p><strong>Valid Until:</strong> ${new Date(alert.end).toLocaleString()}</p>
      
      <h3>Recommended Actions:</h3>
      <ul>
        ${alert.actions.map(action => `<li>${action.type.replace('_', ' ').toUpperCase()}: ${action.target.join(', ')}</li>`).join('')}
      </ul>
      
      <p>Please check the weather dashboard for the latest conditions and take appropriate action.</p>
    `;
  }

  /**
   * Map external alert severity
   */
  private mapExternalSeverity(externalSeverity: string): WeatherAlert['severity'] {
    switch (externalSeverity?.toLowerCase()) {
      case 'extreme': return 'extreme';
      case 'severe': return 'severe';
      case 'moderate': return 'moderate';
      default: return 'minor';
    }
  }

  /**
   * Map external alert type
   */
  private mapExternalType(tags: string[]): WeatherAlert['type'] {
    if (!tags) return 'wind';
    
    const tagStr = tags.join(' ').toLowerCase();
    if (tagStr.includes('wind') || tagStr.includes('gale')) return 'wind';
    if (tagStr.includes('rain') || tagStr.includes('storm')) return 'precipitation';
    if (tagStr.includes('fog') || tagStr.includes('visibility')) return 'visibility';
    if (tagStr.includes('marine') || tagStr.includes('surf')) return 'marine';
    return 'wind';
  }

  /**
   * Get all active alerts
   */
  getActiveAlerts(): WeatherAlert[] {
    return Array.from(this.activeAlerts.values());
  }

  /**
   * Get alerts by severity
   */
  getAlertsBySeverity(severity: WeatherAlert['severity']): WeatherAlert[] {
    return this.getActiveAlerts().filter(alert => alert.severity === severity);
  }

  /**
   * Update alert thresholds
   */
  updateThresholds(newThresholds: Partial<AlertThresholds>): void {
    this.thresholds = { ...this.thresholds, ...newThresholds };
  }
}

// Export singleton instance
export const weatherAlertsService = WeatherAlertsService.getInstance();
export default weatherAlertsService;