# Boat Booking System - Copilot Instructions

This is a Next.js application with TypeScript for a boat booking system with the following features:

## Project Overview
- **LINE Bot integration** for customer interaction and booking
- **PayPal payment processing** with webhook handling
- **Google Sheets data synchronization** for external reporting
- **PostgreSQL database** with comprehensive inventory management
- **Role-based access control (RBAC)** for admin functions
- **NextAuth.js authentication** with multiple providers
- **Multi-channel notifications** (Email, SMS, LINE)

## Project Structure
- `app/` - Next.js 13+ app directory with API routes and pages
- `components/` - Reusable React components with TypeScript
- `lib/` - Utility functions, database connections, and service layers
- `types/` - Comprehensive TypeScript type definitions

## Key Technologies & Integrations
- **Frontend**: Next.js 13+ with TypeScript, Tailwind CSS
- **Backend**: PostgreSQL database with connection pooling
- **Authentication**: NextAuth.js with credential and OAuth providers
- **Payments**: PayPal SDK with webhook verification
- **Messaging**: LINE Messaging API for chatbot functionality
- **External APIs**: Google Sheets API for data synchronization
- **Notifications**: Nodemailer (email), Twilio (SMS), LINE Push API

## Development Guidelines

### Database Operations
- Use the connection pool from `lib/db.ts`
- Handle null/undefined values in query results
- Implement proper error handling and transaction rollbacks
- Use parameterized queries to prevent SQL injection

### API Development
- Follow RESTful conventions for API endpoints
- Implement proper error responses with status codes
- Use TypeScript interfaces for request/response validation
- Handle webhook signature verification for external services

### Service Layer Architecture
- Keep business logic in service files (`lib/services/`)
- Maintain separation of concerns between services
- Implement proper error propagation and logging
- Use dependency injection patterns where applicable

### Security Considerations
- Validate all input data using TypeScript types
- Implement RBAC checks in admin routes
- Use environment variables for sensitive configuration
- Verify webhook signatures for external integrations

### Code Quality
- Use TypeScript strictly with proper type definitions
- Follow ESLint configuration with relaxed `any` usage during development
- Implement proper error boundaries and fallback UI
- Use consistent naming conventions across the codebase

## Environment Setup
Ensure all required environment variables are configured:
- Database credentials and connection settings
- NextAuth.js configuration with secure secrets
- PayPal sandbox/production credentials
- LINE Bot channel access tokens
- Google Sheets API service account credentials
- Email and SMS service provider settings

## Phase-based Development
The project follows a structured development approach:
1. **Foundation** - Project setup and core architecture
2. **Inventory** - Seat management and availability tracking
3. **Booking** - Customer booking flow and data handling
4. **Payment** - PayPal integration with webhook processing
5. **Admin** - Dashboard with role-based access control
6. **Enhancement** - UI improvements and additional features

When working on this project, prioritize data consistency, user experience, and security considerations.