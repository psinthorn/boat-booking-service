import { query } from '../db';

export interface WeatherDataRecord {
  id?: number;
  location_name: string;
  latitude: number;
  longitude: number;
  temperature?: number;
  wind_speed?: number;
  wave_height?: number;
  visibility?: number;
  tour_suitability_score?: number;
  tour_conditions?: 'excellent' | 'good' | 'fair' | 'poor' | 'unsafe';
  weather_timestamp: Date;
  recorded_at?: Date;
}

export interface WeatherAlertRecord {
  id?: number;
  alert_type: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  condition_type: string;
  threshold_value?: number;
  actual_value?: number;
  location_name: string;
  title: string;
  message: string;
  recommendation?: string;
  status?: 'active' | 'resolved' | 'expired' | 'dismissed';
  triggered_at?: Date;
  resolved_at?: Date;
}

class WeatherDatabaseService {
  // Weather Data Operations
  async storeWeatherData(weatherData: WeatherDataRecord): Promise<number> {
    try {
      const queryText = `
        INSERT INTO weather_data (
          location_name, latitude, longitude, temperature, wind_speed,
          wave_height, visibility, tour_suitability_score, tour_conditions, 
          weather_timestamp, recorded_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `;
      
      const values = [
        weatherData.location_name,
        weatherData.latitude,
        weatherData.longitude,
        weatherData.temperature,
        weatherData.wind_speed,
        weatherData.wave_height,
        weatherData.visibility,
        weatherData.tour_suitability_score,
        weatherData.tour_conditions,
        weatherData.weather_timestamp.toISOString()
      ];

      const result = await query(queryText, values);
      return result.lastInsertRowid || 1;
    } catch (error) {
      console.error('Failed to store weather data:', error);
      throw error;
    }
  }

  async getRecentWeatherData(location: string, hours: number = 24): Promise<WeatherDataRecord[]> {
    try {
      const queryText = `
        SELECT * FROM weather_data
        WHERE location_name = ? 
          AND recorded_at >= datetime('now', '-${hours} hours')
        ORDER BY recorded_at DESC
      `;
      
      const result = await query(queryText, [location]);
      return result.rows || result || [];
    } catch (error) {
      console.error('Failed to get recent weather data:', error);
      return [];
    }
  }

  async getLatestWeatherData(location: string): Promise<WeatherDataRecord | null> {
    try {
      const queryText = `
        SELECT * FROM weather_data
        WHERE location_name = ?
        ORDER BY recorded_at DESC
        LIMIT 1
      `;
      
      const result = await query(queryText, [location]);
      return result.rows?.[0] || result?.[0] || null;
    } catch (error) {
      console.error('Failed to get latest weather data:', error);
      return null;
    }
  }

  // Weather Alert Operations
  async createWeatherAlert(alert: WeatherAlertRecord): Promise<number> {
    try {
      const queryText = `
        INSERT INTO weather_alerts (
          alert_type, severity, condition_type, threshold_value, actual_value,
          location_name, title, message, recommendation, status, triggered_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `;
      
      const values = [
        alert.alert_type,
        alert.severity,
        alert.condition_type,
        alert.threshold_value,
        alert.actual_value,
        alert.location_name,
        alert.title,
        alert.message,
        alert.recommendation,
        alert.status || 'active'
      ];

      const result = await query(queryText, values);
      return result.lastInsertRowid || 1;
    } catch (error) {
      console.error('Failed to create weather alert:', error);
      throw error;
    }
  }

  async getActiveAlerts(location?: string): Promise<WeatherAlertRecord[]> {
    try {
      let queryText = `
        SELECT * FROM weather_alerts
        WHERE status = 'active'
      `;
      
      const params: any[] = [];
      if (location) {
        queryText += ` AND location_name = ?`;
        params.push(location);
      }
      
      queryText += ` ORDER BY severity DESC, triggered_at DESC`;
      
      const result = await query(queryText, params);
      return result.rows || result || [];
    } catch (error) {
      console.error('Failed to get active alerts:', error);
      return [];
    }
  }

  async resolveAlert(alertId: number, autoResolved: boolean = false): Promise<void> {
    try {
      const queryText = `
        UPDATE weather_alerts
        SET status = 'resolved', resolved_at = datetime('now')
        WHERE id = ?
      `;
      
      await query(queryText, [alertId]);
    } catch (error) {
      console.error('Failed to resolve alert:', error);
      throw error;
    }
  }

  async updateAlertActions(alertId: number, action: any, notification?: any): Promise<void> {
    try {
      // For SQLite, we'll store actions as JSON text
      const queryText = `
        UPDATE weather_alerts
        SET actions_taken = json_set(COALESCE(actions_taken, '[]'), '$[#]', ?)
        WHERE id = ?
      `;
      
      await query(queryText, [JSON.stringify(action), alertId]);
    } catch (error) {
      console.error('Failed to update alert actions:', error);
      throw error;
    }
  }

  // Analytics and Reporting
  async getWeatherStats(location: string, days: number = 30): Promise<any> {
    try {
      const queryText = `
        SELECT 
          COUNT(*) as total_readings,
          AVG(temperature) as avg_temperature,
          AVG(wind_speed) as avg_wind_speed,
          AVG(wave_height) as avg_wave_height,
          AVG(tour_suitability_score) as avg_suitability,
          COUNT(CASE WHEN tour_conditions = 'excellent' THEN 1 END) as excellent_days,
          COUNT(CASE WHEN tour_conditions = 'good' THEN 1 END) as good_days,
          COUNT(CASE WHEN tour_conditions = 'fair' THEN 1 END) as fair_days,
          COUNT(CASE WHEN tour_conditions = 'poor' THEN 1 END) as poor_days,
          COUNT(CASE WHEN tour_conditions = 'unsafe' THEN 1 END) as unsafe_days
        FROM weather_data
        WHERE location_name = ? 
          AND recorded_at >= datetime('now', '-${days} days')
      `;
      
      const result = await query(queryText, [location]);
      return result.rows?.[0] || result?.[0] || {
        total_readings: 0,
        avg_temperature: 0,
        avg_wind_speed: 0,
        avg_wave_height: 0,
        avg_suitability: 0,
        excellent_days: 0,
        good_days: 0,
        fair_days: 0,
        poor_days: 0,
        unsafe_days: 0
      };
    } catch (error) {
      console.error('Failed to get weather stats:', error);
      return {};
    }
  }

  async getAlertStats(location: string, days: number = 30): Promise<any> {
    try {
      const queryText = `
        SELECT 
          COUNT(*) as total_alerts,
          COUNT(CASE WHEN severity = 'minor' THEN 1 END) as minor_alerts,
          COUNT(CASE WHEN severity = 'moderate' THEN 1 END) as moderate_alerts,
          COUNT(CASE WHEN severity = 'severe' THEN 1 END) as severe_alerts,
          COUNT(CASE WHEN severity = 'extreme' THEN 1 END) as extreme_alerts,
          AVG(CASE WHEN resolved_at IS NOT NULL 
              THEN (strftime('%s', resolved_at) - strftime('%s', triggered_at)) / 3600.0 
              ELSE NULL END) as avg_duration_hours
        FROM weather_alerts
        WHERE location_name = ? 
          AND triggered_at >= datetime('now', '-${days} days')
      `;
      
      const result = await query(queryText, [location]);
      return result.rows?.[0] || result?.[0] || {
        total_alerts: 0,
        minor_alerts: 0,
        moderate_alerts: 0,
        severe_alerts: 0,
        extreme_alerts: 0,
        avg_duration_hours: 0
      };
    } catch (error) {
      console.error('Failed to get alert stats:', error);
      return {};
    }
  }

  // Cleanup old data
  async cleanupOldData(daysToKeep: number = 90): Promise<void> {
    try {
      // Delete old weather data
      await query(`
        DELETE FROM weather_data 
        WHERE recorded_at < datetime('now', '-${daysToKeep} days')
      `);

      // Delete old resolved alerts
      await query(`
        DELETE FROM weather_alerts 
        WHERE status IN ('resolved', 'expired', 'dismissed')
          AND triggered_at < datetime('now', '-${daysToKeep} days')
      `);
    } catch (error) {
      console.error('Failed to cleanup old data:', error);
      throw error;
    }
  }
}

export const weatherDb = new WeatherDatabaseService();