-- Weather System Tables for SQLite
-- Creates tables for weather data storage and alert management

-- Weather data storage for historical tracking
CREATE TABLE IF NOT EXISTS weather_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location_name TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    
    -- Current conditions
    temperature REAL,
    feels_like REAL,
    humidity INTEGER,
    pressure REAL,
    visibility INTEGER,
    
    -- Weather description
    weather_main TEXT,
    weather_description TEXT,
    weather_icon TEXT,
    
    -- Wind conditions
    wind_speed REAL,
    wind_direction INTEGER,
    wind_gust REAL,
    
    -- Marine conditions
    wave_height REAL,
    wave_period INTEGER,
    wave_direction INTEGER,
    sea_temperature REAL,
    
    -- UV and precipitation
    uv_index REAL,
    precipitation_1h REAL DEFAULT 0,
    precipitation_3h REAL DEFAULT 0,
    
    -- Tour suitability
    tour_suitability_score INTEGER CHECK (tour_suitability_score BETWEEN 0 AND 100),
    tour_conditions TEXT CHECK (tour_conditions IN ('excellent', 'good', 'fair', 'poor', 'unsafe')),
    
    -- Timestamps
    weather_timestamp TEXT NOT NULL,
    recorded_at TEXT DEFAULT (datetime('now'))
);

-- Weather alerts for automated monitoring
CREATE TABLE IF NOT EXISTS weather_alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    alert_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('minor', 'moderate', 'severe', 'extreme')),
    
    -- Alert conditions
    condition_type TEXT NOT NULL,
    threshold_value REAL,
    actual_value REAL,
    
    -- Location information
    location_name TEXT NOT NULL,
    latitude REAL NOT NULL DEFAULT 0,
    longitude REAL NOT NULL DEFAULT 0,
    
    -- Alert details
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    recommendation TEXT,
    
    -- Status tracking
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'expired', 'dismissed')),
    auto_resolved BOOLEAN DEFAULT 0,
    
    -- Actions taken (JSON text)
    actions_taken TEXT DEFAULT '[]',
    notifications_sent TEXT DEFAULT '[]',
    tours_affected INTEGER DEFAULT 0,
    
    -- Timestamps
    triggered_at TEXT DEFAULT (datetime('now')),
    resolved_at TEXT,
    expires_at TEXT,
    
    -- Weather data reference
    weather_data_id INTEGER REFERENCES weather_data(id)
);

-- Tour weather conditions tracking
CREATE TABLE IF NOT EXISTS tour_weather_conditions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tour_id INTEGER NOT NULL, -- References tours table
    booking_date TEXT NOT NULL,
    
    -- Weather at booking time
    booking_weather_id INTEGER REFERENCES weather_data(id),
    booking_suitability_score INTEGER,
    
    -- Weather at tour time (if available)
    tour_weather_id INTEGER REFERENCES weather_data(id),
    actual_suitability_score INTEGER,
    
    -- Conditions assessment
    conditions_changed BOOLEAN DEFAULT 0,
    weather_impact TEXT, -- 'none', 'minor', 'moderate', 'significant', 'cancellation'
    
    -- Decision tracking
    tour_status TEXT DEFAULT 'scheduled' CHECK (tour_status IN ('scheduled', 'confirmed', 'modified', 'cancelled', 'completed')),
    weather_decision_reason TEXT,
    decided_by TEXT, -- Admin user who made weather-related decisions
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    
    -- Unique constraint to prevent duplicate entries
    UNIQUE(tour_id, booking_date)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_weather_location_time ON weather_data(location_name, weather_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_weather_recorded_at ON weather_data(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_weather_tour_conditions ON weather_data(tour_conditions, weather_timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_alerts_status_severity ON weather_alerts(status, severity, triggered_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_location ON weather_alerts(location_name, triggered_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_condition_type ON weather_alerts(condition_type, status);

CREATE INDEX IF NOT EXISTS idx_tour_weather_date ON tour_weather_conditions(booking_date DESC);
CREATE INDEX IF NOT EXISTS idx_tour_weather_status ON tour_weather_conditions(tour_status, booking_date);
CREATE INDEX IF NOT EXISTS idx_tour_weather_impact ON tour_weather_conditions(weather_impact, booking_date DESC);