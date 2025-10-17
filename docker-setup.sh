#!/bin/bash

# Boat Booking System Docker Setup Script
# This script helps set up and run the boat booking system using Docker

set -e

echo "🚢 Boat Booking System Docker Setup"
echo "=================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first:"
    echo "   - macOS: https://docs.docker.com/desktop/mac/install/"
    echo "   - Windows: https://docs.docker.com/desktop/windows/install/"
    echo "   - Linux: https://docs.docker.com/engine/install/"
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker compose &> /dev/null && ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not available. Please install Docker Compose."
    exit 1
fi

# Use docker compose or docker-compose based on availability
DOCKER_COMPOSE="docker compose"
if ! command -v docker compose &> /dev/null; then
    DOCKER_COMPOSE="docker-compose"
fi

echo "✅ Docker and Docker Compose are available"

# Check if .env.local exists, if not copy from .env.docker
if [ ! -f ".env.local" ]; then
    echo "📝 Creating .env.local from .env.docker template"
    cp .env.docker .env.local
    echo "⚠️  Please update .env.local with your actual configuration values"
fi

# Create logs directory
mkdir -p logs

echo "🏗️  Building and starting services..."

# Build and start services
$DOCKER_COMPOSE up -d --build

echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service health
echo "🔍 Checking service status..."
$DOCKER_COMPOSE ps

echo ""
echo "🎉 Setup complete! Your boat booking system is running:"
echo ""
echo "📱 Application: http://localhost:3000"
echo "🗄️  Database: localhost:5432"
echo "🔧 pgAdmin: http://localhost:8080 (admin@boatbooking.com / admin123)"
echo "🔄 Redis: localhost:6379"
echo ""
echo "📋 Useful commands:"
echo "   - View logs: $DOCKER_COMPOSE logs -f"
echo "   - Stop services: $DOCKER_COMPOSE down"
echo "   - Restart services: $DOCKER_COMPOSE restart"
echo "   - View service status: $DOCKER_COMPOSE ps"
echo ""
echo "🔧 To access the database:"
echo "   - Host: localhost"
echo "   - Port: 5432"
echo "   - Database: boat_booking"
echo "   - Username: boat_user"
echo "   - Password: boat_password_123"
echo ""
echo "⚙️  Admin panel: http://localhost:3000/admin"
echo "   - Email: admin@boatbooking.com"
echo "   - Password: admin123 (CHANGE IN PRODUCTION!)"