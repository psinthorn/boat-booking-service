# Database Configuration

This project uses a dual database setup for optimal development and production workflows:

## Development Environment (SQLite)
- **Database**: SQLite (`database/boat_booking_dev.db`)
- **Benefits**: No external dependencies, fast setup, portable
- **Auto-configured**: Works out of the box in development mode

## Production Environment (PostgreSQL - Neon)
- **Database**: PostgreSQL via Neon.tech
- **Benefits**: Scalable, robust, cloud-hosted
- **Configuration**: Via `DATABASE_URL` environment variable

## Quick Start

### Development Setup
1. **Initialize database**:
   ```bash
   npm run db:init
   ```

2. **Start development**:
   ```bash
   npm run dev
   ```
   The SQLite database will be automatically created and used.

3. **Reset database** (if needed):
   ```bash
   npm run db:reset
   ```

### Production Setup (Neon.tech)
1. **Create Neon database**:
   - Sign up at [neon.tech](https://neon.tech)
   - Create a new project
   - Copy the connection string

2. **Set environment variables**:
   ```bash
   # .env.production.local
   NODE_ENV=production
   DATABASE_URL=postgresql://username:password@ep-xxxxx.us-east-1.aws.neon.tech/dbname?sslmode=require
   ```

3. **Initialize production schema**:
   - Use the `database/schema.sql` file to set up your Neon database
   - Run the SQL commands in your Neon console

## Environment Variables

### Development (.env.local)
```bash
# Development uses SQLite automatically
# No database configuration needed
```

### Production (.env.production.local)
```bash
NODE_ENV=production
DATABASE_URL=your_neon_database_url_here
```

## Database Files

- `database/schema.sql` - PostgreSQL schema for production
- `database/schema-sqlite.sql` - SQLite schema for development
- `database/boat_booking_dev.db` - SQLite database file (auto-generated)
- `scripts/init-db.js` - Database initialization script

## Available Scripts

- `npm run db:init` - Initialize SQLite database
- `npm run db:reset` - Reset SQLite database (deletes and recreates)

## How It Works

The system automatically detects the environment:

1. **Development** (`NODE_ENV=development` or not set):
   - Uses SQLite with `better-sqlite3`
   - Database file: `database/boat_booking_dev.db`
   - Auto-initializes if file doesn't exist

2. **Production** (`NODE_ENV=production`):
   - Uses PostgreSQL with connection pooling
   - Connects via `DATABASE_URL` environment variable
   - Expects database to be pre-configured

## Query Compatibility

The database abstraction layer (`lib/db.ts`) automatically handles differences between SQLite and PostgreSQL:

- **Parameter binding**: Converts PostgreSQL `$1, $2` to SQLite `?, ?`
- **Result format**: Normalizes response format between databases
- **Data types**: Maps SQLite INTEGER to PostgreSQL SERIAL, etc.

## Sample Data

Both databases include sample data:
- Admin user: `admin@boatbooking.com` / `admin123`
- Sample tour types and boats
- Ready for immediate testing

## Troubleshooting

### SQLite Issues
- Ensure `database/` directory exists
- Check file permissions
- Run `npm run db:reset` to recreate

### PostgreSQL/Neon Issues
- Verify `DATABASE_URL` format
- Check network connectivity
- Ensure database schema is initialized

### Migration Between Environments
- Development data is local only (SQLite)
- Production uses separate PostgreSQL database
- No automatic migration between environments (by design)