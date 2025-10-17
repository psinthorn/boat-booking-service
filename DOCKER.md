# Docker Development Guide

## 🐳 Docker Setup for Boat Booking System

This guide helps you run the boat booking system using Docker containers for easy development and deployment.

### Prerequisites

1. **Docker Desktop** (includes Docker Compose)
   - macOS: [Download Docker Desktop for Mac](https://docs.docker.com/desktop/mac/install/)
   - Windows: [Download Docker Desktop for Windows](https://docs.docker.com/desktop/windows/install/)
   - Linux: [Install Docker Engine](https://docs.docker.com/engine/install/)

2. **System Requirements**
   - 4GB+ RAM available for Docker
   - 10GB+ free disk space

### 🚀 Quick Start

1. **Clone and navigate to the project:**
   ```bash
   git clone <repository-url>
   cd boat-booking-service
   ```

2. **Run the setup script:**
   ```bash
   ./docker-setup.sh
   ```

3. **Access the application:**
   - Application: http://localhost:3000
   - Admin Panel: http://localhost:3000/admin
   - Database Admin: http://localhost:8080

### 🏗️ Manual Setup

If you prefer manual setup:

1. **Copy environment file:**
   ```bash
   cp .env.docker .env.local
   # Edit .env.local with your actual configuration
   ```

2. **Build and start services:**
   ```bash
   docker compose up -d --build
   ```

3. **Check service status:**
   ```bash
   docker compose ps
   ```

### 📋 Services Overview

| Service | Port | Description |
|---------|------|-------------|
| **app** | 3000 | Next.js Application |
| **postgres** | 5432 | PostgreSQL Database |
| **redis** | 6379 | Redis Cache |
| **pgadmin** | 8080 | Database Admin UI |

### 🔧 Development Commands

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f
docker compose logs -f app  # Specific service

# Stop all services
docker compose down

# Restart services
docker compose restart

# Rebuild and restart
docker compose up -d --build

# Remove all containers and volumes
docker compose down -v

# Execute commands inside containers
docker compose exec app bash
docker compose exec postgres psql -U boat_user -d boat_booking
```

### 🗄️ Database Access

**Connection Details:**
- Host: `localhost`
- Port: `5432`
- Database: `boat_booking`
- Username: `boat_user`
- Password: `boat_password_123`

**pgAdmin Access:**
- URL: http://localhost:8080
- Email: `admin@boatbooking.com`
- Password: `admin123`

### 🔍 Health Checks

The system includes health checks for monitoring:

```bash
# Check application health
curl http://localhost:3000/api/health

# Check container health
docker compose ps
```

### 📁 Volume Management

Persistent data is stored in Docker volumes:
- `postgres_data`: Database files
- `redis_data`: Redis persistence
- `pgadmin_data`: pgAdmin configuration

### 🐛 Troubleshooting

**Common Issues:**

1. **Port already in use:**
   ```bash
   # Check what's using the port
   lsof -i :3000
   # Kill the process or change port in docker-compose.yml
   ```

2. **Database connection errors:**
   ```bash
   # Reset database
   docker compose down -v
   docker compose up -d
   ```

3. **Application build errors:**
   ```bash
   # Clean rebuild
   docker compose down
   docker compose build --no-cache
   docker compose up -d
   ```

4. **Permission errors (Linux):**
   ```bash
   # Fix file permissions
   sudo chown -R $USER:$USER .
   ```

### 🔄 Data Management

**Backup Database:**
```bash
docker compose exec postgres pg_dump -U boat_user boat_booking > backup.sql
```

**Restore Database:**
```bash
docker compose exec -T postgres psql -U boat_user boat_booking < backup.sql
```

**Initialize Database:**
```bash
docker compose exec postgres psql -U boat_user -d boat_booking -f /docker-entrypoint-initdb.d/schema.sql
```

### 🚀 Production Deployment

For production deployment:

1. **Update environment variables:**
   - Change all passwords and secrets
   - Set `NODE_ENV=production`
   - Configure production database
   - Set up SSL certificates

2. **Security considerations:**
   - Remove development services (pgadmin)
   - Use Docker secrets for sensitive data
   - Configure firewall rules
   - Enable container resource limits

3. **Deploy with production profile:**
   ```bash
   docker compose -f docker-compose.yml --profile production up -d
   ```

### 📊 Monitoring

Monitor your containers:

```bash
# Resource usage
docker stats

# Container logs
docker compose logs -f --tail=100

# System events
docker events
```

### 🧪 Testing

Run tests in Docker environment:

```bash
# Run tests inside container
docker compose exec app npm test

# Run specific test file
docker compose exec app npm test -- booking.test.js
```

### 🔧 Development Profile

Use development profile for additional services:

```bash
# Start with development services
docker compose --profile development up -d
```

This includes:
- Hot reload for development
- Additional debugging tools
- Development database seeding

---

**Need help?** Check the main README.md or create an issue in the repository.