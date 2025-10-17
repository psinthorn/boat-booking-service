-- Weather System Tables Migration
-- Creates tables for weather data storage and alert management

-- Weather data storage for historical tracking
CREATE TABLE IF NOT EXISTS weather_data (
    id SERIAL PRIMARY KEY,
    location_name VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    
    -- Current conditions
    temperature DECIMAL(4, 2),
    feels_like DECIMAL(4, 2),
    humidity INTEGER,
    pressure DECIMAL(7, 2),
    visibility INTEGER,
    
    -- Weather description
    weather_main VARCHAR(50),
    weather_description VARCHAR(100),
    weather_icon VARCHAR(10),
    
    -- Wind conditions
    wind_speed DECIMAL(5, 2),
    wind_direction INTEGER,
    wind_gust DECIMAL(5, 2),
    
    -- Marine conditions
    wave_height DECIMAL(4, 2),
    wave_period INTEGER,
    wave_direction INTEGER,
    sea_temperature DECIMAL(4, 2),
    
    -- UV and precipitation
    uv_index DECIMAL(3, 1),
    precipitation_1h DECIMAL(5, 2) DEFAULT 0,
    precipitation_3h DECIMAL(5, 2) DEFAULT 0,
    
    -- Tour suitability
    tour_suitability_score INTEGER CHECK (tour_suitability_score BETWEEN 0 AND 100),
    tour_conditions VARCHAR(20) CHECK (tour_conditions IN ('excellent', 'good', 'fair', 'poor', 'unsafe')),
    
    -- Timestamps
    weather_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes for common queries
    INDEX idx_weather_location_time (location_name, weather_timestamp DESC),
    INDEX idx_weather_recorded_at (recorded_at DESC),
    INDEX idx_weather_tour_conditions (tour_conditions, weather_timestamp DESC)
);

-- Weather alerts for automated monitoring
CREATE TABLE IF NOT EXISTS weather_alerts (
    id SERIAL PRIMARY KEY,
    alert_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('minor', 'moderate', 'severe', 'extreme')),
    
    -- Alert conditions
    condition_type VARCHAR(50) NOT NULL,
    threshold_value DECIMAL(10, 2),
    actual_value DECIMAL(10, 2),
    
    -- Location information
    location_name VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    
    -- Alert details
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    recommendation TEXT,
    
    -- Status tracking
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'expired', 'dismissed')),
    auto_resolved BOOLEAN DEFAULT FALSE,
    
    -- Actions taken
    actions_taken JSONB DEFAULT '[]',
    notifications_sent JSONB DEFAULT '[]',
    tours_affected INTEGER DEFAULT 0,
    
    -- Timestamps
    triggered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    
    -- Weather data reference
    weather_data_id INTEGER REFERENCES weather_data(id),
    
    -- Indexes for alert management
    INDEX idx_alerts_status_severity (status, severity, triggered_at DESC),
    INDEX idx_alerts_location (location_name, triggered_at DESC),
    INDEX idx_alerts_condition_type (condition_type, status),
    INDEX idx_alerts_expires (expires_at) WHERE status = 'active'
);

-- Tour weather conditions tracking
CREATE TABLE IF NOT EXISTS tour_weather_conditions (
    id SERIAL PRIMARY KEY,
    tour_id INTEGER NOT NULL, -- References tours table
    booking_date DATE NOT NULL,
    
    -- Weather at booking time
    booking_weather_id INTEGER REFERENCES weather_data(id),
    booking_suitability_score INTEGER,
    
    -- Weather at tour time (if available)
    tour_weather_id INTEGER REFERENCES weather_data(id),
    actual_suitability_score INTEGER,
    
    -- Conditions assessment
    conditions_changed BOOLEAN DEFAULT FALSE,
    weather_impact VARCHAR(50), -- 'none', 'minor', 'moderate', 'significant', 'cancellation'
    
    -- Decision tracking
    tour_status VARCHAR(20) DEFAULT 'scheduled' CHECK (tour_status IN ('scheduled', 'confirmed', 'modified', 'cancelled', 'completed')),
    weather_decision_reason TEXT,
    decided_by VARCHAR(100), -- Admin user who made weather-related decisions
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_tour_weather_date (booking_date DESC),
    INDEX idx_tour_weather_status (tour_status, booking_date),
    INDEX idx_tour_weather_impact (weather_impact, booking_date DESC),
    
    -- Unique constraint to prevent duplicate entries
    UNIQUE(tour_id, booking_date)
);

-- Weather forecast accuracy tracking
CREATE TABLE IF NOT EXISTS weather_forecast_accuracy (
    id SERIAL PRIMARY KEY,
    location_name VARCHAR(100) NOT NULL,
    
    -- Forecast details
    forecast_date DATE NOT NULL,
    forecast_for_date DATE NOT NULL,
    days_ahead INTEGER GENERATED ALWAYS AS (forecast_for_date - forecast_date) STORED,
    
    -- Forecasted vs actual conditions
    forecast_temperature DECIMAL(4, 2),
    actual_temperature DECIMAL(4, 2),
    temperature_accuracy DECIMAL(5, 2), -- Percentage accuracy
    
    forecast_wind_speed DECIMAL(5, 2),
    actual_wind_speed DECIMAL(5, 2),
    wind_accuracy DECIMAL(5, 2),
    
    forecast_conditions VARCHAR(100),
    actual_conditions VARCHAR(100),
    conditions_match BOOLEAN,
    
    -- Overall accuracy score
    overall_accuracy DECIMAL(5, 2),
    
    -- References to weather data
    forecast_data_id INTEGER REFERENCES weather_data(id),
    actual_data_id INTEGER REFERENCES weather_data(id),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes for analysis
    INDEX idx_forecast_accuracy_location (location_name, forecast_for_date DESC),
    INDEX idx_forecast_accuracy_days_ahead (days_ahead, overall_accuracy DESC),
    INDEX idx_forecast_accuracy_date (forecast_for_date DESC)
);

-- Alert configuration for dynamic threshold management
CREATE TABLE IF NOT EXISTS weather_alert_config (
    id SERIAL PRIMARY KEY,
    location_name VARCHAR(100) NOT NULL,
    condition_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('minor', 'moderate', 'severe', 'extreme')),
    
    -- Threshold values
    threshold_value DECIMAL(10, 2) NOT NULL,
    threshold_operator VARCHAR(10) NOT NULL CHECK (threshold_operator IN ('>', '>=', '<', '<=', '=', '!=')),
    
    -- Configuration details
    enabled BOOLEAN DEFAULT TRUE,
    alert_title_template VARCHAR(200),
    message_template TEXT,
    recommendation_template TEXT,
    
    -- Auto-resolution settings
    auto_resolve_enabled BOOLEAN DEFAULT TRUE,
    auto_resolve_threshold DECIMAL(10, 2),
    auto_resolve_duration_minutes INTEGER DEFAULT 60,
    
    -- Actions configuration
    notify_staff BOOLEAN DEFAULT TRUE,
    notify_customers BOOLEAN DEFAULT FALSE,
    restrict_tours BOOLEAN DEFAULT FALSE,
    cancel_tours BOOLEAN DEFAULT FALSE,
    
    -- Timestamps and tracking
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    
    -- Ensure unique configuration per location/condition/severity
    UNIQUE(location_name, condition_type, severity),
    
    -- Index for quick lookups
    INDEX idx_alert_config_location_enabled (location_name, enabled)
);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tour_weather_conditions_updated_at 
    BEFORE UPDATE ON tour_weather_conditions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_weather_alert_config_updated_at 
    BEFORE UPDATE ON weather_alert_config 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default alert configurations
INSERT INTO weather_alert_config (location_name, condition_type, severity, threshold_value, threshold_operator, alert_title_template, message_template, recommendation_template, notify_staff, notify_customers, restrict_tours, cancel_tours) VALUES
-- Wind speed alerts
('Default', 'wind_speed', 'minor', 15.0, '>=', 'Moderate Wind Advisory', 'Wind speeds reaching {{value}} m/s. Tours may experience choppier conditions.', 'Inform passengers about potential rough conditions and ensure safety equipment is ready.', true, false, false, false),
('Default', 'wind_speed', 'moderate', 20.0, '>=', 'Strong Wind Warning', 'Strong winds of {{value}} m/s detected. Consider tour modifications.', 'Review tour routes and consider postponing open water activities.', true, true, true, false),
('Default', 'wind_speed', 'severe', 25.0, '>=', 'Severe Wind Alert', 'Dangerous wind conditions of {{value}} m/s. Tours should be cancelled.', 'Cancel all tours immediately and notify customers of safety concerns.', true, true, false, true),

-- Wave height alerts
('Default', 'wave_height', 'moderate', 2.0, '>=', 'High Wave Advisory', 'Wave heights reaching {{value}}m. Rough sea conditions expected.', 'Brief passengers on sea conditions and ensure comfort measures are in place.', true, true, false, false),
('Default', 'wave_height', 'severe', 3.0, '>=', 'Dangerous Sea Conditions', 'Very high waves of {{value}}m detected. Tours unsafe.', 'Cancel tours due to dangerous sea conditions and offer rescheduling options.', true, true, false, true),

-- Visibility alerts
('Default', 'visibility', 'moderate', 5000, '<=', 'Reduced Visibility Warning', 'Visibility reduced to {{value}}m. Navigation may be impaired.', 'Use extra caution during navigation and consider shorter routes.', true, false, true, false),
('Default', 'visibility', 'severe', 1000, '<=', 'Poor Visibility Alert', 'Very poor visibility of {{value}}m. Tours unsafe.', 'Cancel tours due to dangerous visibility conditions.', true, true, false, true),

-- Precipitation alerts
('Default', 'precipitation_1h', 'minor', 2.0, '>=', 'Rain Advisory', 'Light rain of {{value}}mm/hr expected.', 'Ensure passengers have rain protection and brief on wet conditions.', true, false, false, false),
('Default', 'precipitation_1h', 'moderate', 5.0, '>=', 'Heavy Rain Warning', 'Heavy rain of {{value}}mm/hr detected.', 'Consider tour modifications or indoor alternatives.', true, true, true, false),
('Default', 'precipitation_1h', 'severe', 10.0, '>=', 'Severe Rain Alert', 'Very heavy rain of {{value}}mm/hr. Tours should be cancelled.', 'Cancel tours due to severe weather and offer rescheduling.', true, true, false, true);

-- Create views for common queries
CREATE OR REPLACE VIEW recent_weather AS
SELECT 
    wd.*,
    wa.id as alert_id,
    wa.severity as alert_severity,
    wa.status as alert_status
FROM weather_data wd
LEFT JOIN weather_alerts wa ON wa.weather_data_id = wd.id 
    AND wa.status = 'active'
WHERE wd.recorded_at >= NOW() - INTERVAL '24 hours'
ORDER BY wd.recorded_at DESC;

CREATE OR REPLACE VIEW active_weather_alerts AS
SELECT 
    wa.*,
    wd.weather_timestamp,
    wd.location_name as weather_location,
    wd.tour_suitability_score
FROM weather_alerts wa
JOIN weather_data wd ON wa.weather_data_id = wd.id
WHERE wa.status = 'active'
    AND (wa.expires_at IS NULL OR wa.expires_at > NOW())
ORDER BY wa.severity DESC, wa.triggered_at DESC;

CREATE OR REPLACE VIEW tour_weather_summary AS
SELECT 
    twc.*,
    bw.weather_main as booking_weather,
    bw.tour_suitability_score as booking_score,
    tw.weather_main as tour_weather,
    tw.tour_suitability_score as actual_score,
    CASE 
        WHEN twc.actual_suitability_score IS NOT NULL THEN 
            twc.actual_suitability_score - twc.booking_suitability_score
        ELSE NULL
    END as suitability_change
FROM tour_weather_conditions twc
LEFT JOIN weather_data bw ON twc.booking_weather_id = bw.id
LEFT JOIN weather_data tw ON twc.tour_weather_id = tw.id
ORDER BY twc.booking_date DESC;