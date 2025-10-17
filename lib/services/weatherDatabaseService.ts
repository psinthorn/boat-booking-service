import { query } from '../db';

export interface WeatherDataRecord {
  id?: number;
  location_name: string;
  latitude: number;
  longitude: number;
  temperature?: number;
  feels_like?: number;
  humidity?: number;
  pressure?: number;
  visibility?: number;
  weather_main?: string;
  weather_description?: string;
  weather_icon?: string;
  wind_speed?: number;
  wind_direction?: number;
  wind_gust?: number;
  wave_height?: number;
  wave_period?: number;
  wave_direction?: number;
  sea_temperature?: number;
  uv_index?: number;
  precipitation_1h?: number;
  precipitation_3h?: number;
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
  latitude: number;
  longitude: number;
  title: string;
  message: string;
  recommendation?: string;
  status?: 'active' | 'resolved' | 'expired' | 'dismissed';
  auto_resolved?: boolean;
  actions_taken?: any[];
  notifications_sent?: any[];
  tours_affected?: number;
  triggered_at?: Date;
  resolved_at?: Date;
  expires_at?: Date;
  weather_data_id?: number;
}

export interface AlertConfigRecord {
  id?: number;
  location_name: string;
  condition_type: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  threshold_value: number;
  threshold_operator: '>' | '>=' | '<' | '<=' | '=' | '!=';
  enabled?: boolean;
  alert_title_template?: string;
  message_template?: string;
  recommendation_template?: string;
  auto_resolve_enabled?: boolean;
  auto_resolve_threshold?: number;
  auto_resolve_duration_minutes?: number;
  notify_staff?: boolean;
  notify_customers?: boolean;
  restrict_tours?: boolean;
  cancel_tours?: boolean;
}

class WeatherDatabaseService {
  // Weather Data Operations
  async storeWeatherData(weatherData: WeatherDataRecord): Promise<number> {
    try {
      const query = `
        INSERT INTO weather_data (
          location_name, latitude, longitude, temperature, feels_like, humidity,
          pressure, visibility, weather_main, weather_description, weather_icon,
          wind_speed, wind_direction, wind_gust, wave_height, wave_period,
          wave_direction, sea_temperature, uv_index, precipitation_1h,
          precipitation_3h, tour_suitability_score, tour_conditions, weather_timestamp
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
                  $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
        RETURNING id
      `;
      
      const values = [
        weatherData.location_name,
        weatherData.latitude,
        weatherData.longitude,
        weatherData.temperature,
        weatherData.feels_like,
        weatherData.humidity,
        weatherData.pressure,
        weatherData.visibility,
        weatherData.weather_main,
        weatherData.weather_description,
        weatherData.weather_icon,
        weatherData.wind_speed,
        weatherData.wind_direction,
        weatherData.wind_gust,
        weatherData.wave_height,
        weatherData.wave_period,
        weatherData.wave_direction,
        weatherData.sea_temperature,
        weatherData.uv_index,
        weatherData.precipitation_1h || 0,
        weatherData.precipitation_3h || 0,
        weatherData.tour_suitability_score,
        weatherData.tour_conditions,
        weatherData.weather_timestamp
      ];

      const result = await client.query(query, values);
      return result.rows[0].id;
    } finally {
      client.release();
    }
  }

  async getRecentWeatherData(location: string, hours: number = 24): Promise<WeatherDataRecord[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT * FROM weather_data
        WHERE location_name = $1 
          AND recorded_at >= NOW() - INTERVAL '${hours} hours'
        ORDER BY recorded_at DESC
      `;
      
      const result = await client.query(query, [location]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getLatestWeatherData(location: string): Promise<WeatherDataRecord | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT * FROM weather_data
        WHERE location_name = $1
        ORDER BY recorded_at DESC
        LIMIT 1
      `;
      
      const result = await client.query(query, [location]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Weather Alert Operations
  async createWeatherAlert(alert: WeatherAlertRecord): Promise<number> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO weather_alerts (
          alert_type, severity, condition_type, threshold_value, actual_value,
          location_name, latitude, longitude, title, message, recommendation,
          status, auto_resolved, actions_taken, notifications_sent, tours_affected,
          expires_at, weather_data_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
        RETURNING id
      `;
      
      const values = [
        alert.alert_type,
        alert.severity,
        alert.condition_type,
        alert.threshold_value,
        alert.actual_value,
        alert.location_name,
        alert.latitude,
        alert.longitude,
        alert.title,
        alert.message,
        alert.recommendation,
        alert.status || 'active',
        alert.auto_resolved || false,
        JSON.stringify(alert.actions_taken || []),
        JSON.stringify(alert.notifications_sent || []),
        alert.tours_affected || 0,
        alert.expires_at,
        alert.weather_data_id
      ];

      const result = await client.query(query, values);
      return result.rows[0].id;
    } finally {
      client.release();
    }
  }

  async getActiveAlerts(location?: string): Promise<WeatherAlertRecord[]> {
    const client = await this.pool.connect();
    try {
      let query = `
        SELECT * FROM weather_alerts
        WHERE status = 'active'
          AND (expires_at IS NULL OR expires_at > NOW())
      `;
      
      const params: any[] = [];
      if (location) {
        query += ` AND location_name = $1`;
        params.push(location);
      }
      
      query += ` ORDER BY severity DESC, triggered_at DESC`;
      
      const result = await client.query(query, params);
      return result.rows.map(row => ({
        ...row,
        actions_taken: typeof row.actions_taken === 'string' ? JSON.parse(row.actions_taken) : row.actions_taken,
        notifications_sent: typeof row.notifications_sent === 'string' ? JSON.parse(row.notifications_sent) : row.notifications_sent
      }));
    } finally {
      client.release();
    }
  }

  async resolveAlert(alertId: number, autoResolved: boolean = false): Promise<void> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE weather_alerts
        SET status = 'resolved', resolved_at = NOW(), auto_resolved = $2
        WHERE id = $1
      `;
      
      await client.query(query, [alertId, autoResolved]);
    } finally {
      client.release();
    }
  }

  async updateAlertActions(alertId: number, action: any, notification?: any): Promise<void> {
    const client = await this.pool.connect();
    try {
      let query = `
        UPDATE weather_alerts
        SET actions_taken = COALESCE(actions_taken, '[]'::jsonb) || $2::jsonb
      `;
      
      const params = [alertId, JSON.stringify([action])];
      
      if (notification) {
        query += `, notifications_sent = COALESCE(notifications_sent, '[]'::jsonb) || $3::jsonb`;
        params.push(JSON.stringify([notification]));
      }
      
      query += ` WHERE id = $1`;
      
      await client.query(query, params);
    } finally {
      client.release();
    }
  }

  // Alert Configuration Operations
  async getAlertConfigs(location: string, enabled?: boolean): Promise<AlertConfigRecord[]> {
    const client = await this.pool.connect();
    try {
      let query = `
        SELECT * FROM weather_alert_config
        WHERE location_name IN ($1, 'Default')
      `;
      
      const params = [location];
      
      if (enabled !== undefined) {
        query += ` AND enabled = $2`;
        params.push(enabled);
      }
      
      query += ` ORDER BY 
        CASE WHEN location_name = $1 THEN 1 ELSE 2 END,
        severity DESC
      `;
      
      const result = await client.query(query, params);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateAlertConfig(configId: number, updates: Partial<AlertConfigRecord>): Promise<void> {
    const client = await this.pool.connect();
    try {
      const setClause = [];
      const values = [];
      let paramIndex = 1;

      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined && key !== 'id') {
          setClause.push(`${key} = $${paramIndex}`);
          values.push(value);
          paramIndex++;
        }
      });

      if (setClause.length === 0) return;

      const query = `
        UPDATE weather_alert_config
        SET ${setClause.join(', ')}
        WHERE id = $${paramIndex}
      `;
      
      values.push(configId);
      await client.query(query, values);
    } finally {
      client.release();
    }
  }

  // Tour Weather Tracking
  async createTourWeatherRecord(tourId: number, bookingDate: string, weatherDataId: number): Promise<void> {
    const client = await this.pool.connect();
    try {
      // Get suitability score from weather data
      const weatherQuery = `SELECT tour_suitability_score FROM weather_data WHERE id = $1`;
      const weatherResult = await client.query(weatherQuery, [weatherDataId]);
      const suitabilityScore = weatherResult.rows[0]?.tour_suitability_score;

      const query = `
        INSERT INTO tour_weather_conditions (
          tour_id, booking_date, booking_weather_id, booking_suitability_score
        ) VALUES ($1, $2, $3, $4)
        ON CONFLICT (tour_id, booking_date) 
        DO UPDATE SET 
          booking_weather_id = EXCLUDED.booking_weather_id,
          booking_suitability_score = EXCLUDED.booking_suitability_score,
          updated_at = NOW()
      `;
      
      await client.query(query, [tourId, bookingDate, weatherDataId, suitabilityScore]);
    } finally {
      client.release();
    }
  }

  async updateTourWeatherStatus(
    tourId: number, 
    bookingDate: string, 
    status: string, 
    reason?: string,
    decidedBy?: string
  ): Promise<void> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE tour_weather_conditions
        SET tour_status = $3, weather_decision_reason = $4, decided_by = $5, updated_at = NOW()
        WHERE tour_id = $1 AND booking_date = $2
      `;
      
      await client.query(query, [tourId, bookingDate, status, reason, decidedBy]);
    } finally {
      client.release();
    }
  }

  // Analytics and Reporting
  async getWeatherStats(location: string, days: number = 30): Promise<any> {
    const client = await this.pool.connect();
    try {
      const query = `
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
        WHERE location_name = $1 
          AND recorded_at >= NOW() - INTERVAL '${days} days'
      `;
      
      const result = await client.query(query, [location]);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getAlertStats(location: string, days: number = 30): Promise<any> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT 
          COUNT(*) as total_alerts,
          COUNT(CASE WHEN severity = 'minor' THEN 1 END) as minor_alerts,
          COUNT(CASE WHEN severity = 'moderate' THEN 1 END) as moderate_alerts,
          COUNT(CASE WHEN severity = 'severe' THEN 1 END) as severe_alerts,
          COUNT(CASE WHEN severity = 'extreme' THEN 1 END) as extreme_alerts,
          COUNT(CASE WHEN auto_resolved = true THEN 1 END) as auto_resolved_alerts,
          AVG(tours_affected) as avg_tours_affected,
          AVG(EXTRACT(EPOCH FROM (COALESCE(resolved_at, NOW()) - triggered_at))/3600) as avg_duration_hours
        FROM weather_alerts
        WHERE location_name = $1 
          AND triggered_at >= NOW() - INTERVAL '${days} days'
      `;
      
      const result = await client.query(query, [location]);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  // Cleanup old data
  async cleanupOldData(daysToKeep: number = 90): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Delete old weather data
      await client.query(`
        DELETE FROM weather_data 
        WHERE recorded_at < NOW() - INTERVAL '${daysToKeep} days'
      `);

      // Delete old resolved alerts
      await client.query(`
        DELETE FROM weather_alerts 
        WHERE status IN ('resolved', 'expired', 'dismissed')
          AND triggered_at < NOW() - INTERVAL '${daysToKeep} days'
      `);

      // Delete old tour weather conditions
      await client.query(`
        DELETE FROM tour_weather_conditions 
        WHERE booking_date < CURRENT_DATE - INTERVAL '${daysToKeep} days'
      `);

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export const weatherDb = new WeatherDatabaseService();