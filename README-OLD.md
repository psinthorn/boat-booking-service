# Boat Booking System

A comprehensive Next.js application for managing boat tour bookings with LINE Bot integration, PayPal payments, and multi-channel notifications.

## 🚀 Features

- **LINE Bot Integration** - Customer interaction and booking through LINE messaging
- **PayPal Payment Processing** - Secure payments with webhook handling
- **Google Sheets Sync** - Automatic data synchronization for external reporting
- **Dual Database Support** - SQLite for development, PostgreSQL (Neon) for production
- **Role-Based Access Control** - Multi-level admin permissions (SUPER_ADMIN, INVENTORY_MANAGER, AGENT, FINANCE)
- **NextAuth.js Authentication** - Secure authentication with multiple providers
- **Multi-Channel Notifications** - Email, SMS, LINE, and WhatsApp notifications
- **Inventory Management** - Real-time seat availability tracking
- **Digital Vouchers** - QR code generation for bookings
- **Audit Logging** - Complete activity tracking for compliance

## 🏗️ Project Structure

```
boat-booking-service/
├── app/                          # Next.js 13+ App Router
│   ├── (admin)/                  # Admin panel with RBAC protection
│   │   ├── layout.tsx           # Admin layout with role-based navigation
│   │   ├── page.tsx             # Dashboard with role-specific content
│   │   ├── login/page.tsx       # Admin authentication
│   │   └── forbidden/page.tsx   # Access denied page
│   └── api/                     # API route handlers
│       ├── auth/[...nextauth]/  # NextAuth.js authentication
│       ├── booking/submit/      # Google Form submission handler
│       ├── line/                # LINE Bot webhook
│       └── payment/paypal-webhook/  # PayPal payment webhook
├── components/                   # Reusable React components
│   └── AdminNav.tsx             # Role-based navigation menu
├── lib/                         # Core utilities and services
│   ├── db.ts                    # PostgreSQL connection pool
│   ├── auth.ts                  # NextAuth configuration
│   └── services/                # Business logic services
│       ├── bookingService.ts    # Booking workflow orchestration
│       ├── googleSheetService.ts # Google Sheets integration
│       ├── lineService.ts       # LINE Bot functionality
│       ├── notificationService.ts # Multi-channel notifications
│       ├── paymentService.ts    # PayPal payment processing
│       └── voucherService.ts    # Digital voucher generation
├── types/                       # TypeScript type definitions
│   ├── booking.d.ts            # Booking-related types
│   └── next-auth.d.ts          # NextAuth.js type extensions
├── database/                    # Database schema and migrations
│   └── schema.sql              # Complete PostgreSQL schema
└── .env.local                  # Environment configuration
```

## 🛠️ Technology Stack

- **Frontend**: Next.js 13+ with TypeScript, Tailwind CSS
- **Backend**: PostgreSQL with connection pooling
- **Authentication**: NextAuth.js with credential and OAuth providers
- **Payments**: PayPal SDK with webhook verification
- **Messaging**: LINE Messaging API for chatbot functionality
- **External APIs**: Google Sheets API for data synchronization
- **Notifications**: Nodemailer (email), Twilio (SMS), LINE Push API

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL 12+
- LINE Developer Account (for bot functionality)
- PayPal Developer Account (for payments)
- Google Cloud Platform account (for Sheets API)
- Twilio account (for SMS notifications)

## 🚀 Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd boat-booking-service
npm install
```

### 2. Environment Setup

Configure all required environment variables in `.env.local`:

```env
# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/boat_booking
DB_HOST=localhost
DB_PORT=5432
DB_NAME=boat_booking
DB_USER=your_db_user
DB_PASS=your_db_password

# NextAuth.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# PayPal Configuration
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-client-secret
PAYPAL_ENVIRONMENT=sandbox # or production

# LINE Bot Configuration
LINE_CHANNEL_ACCESS_TOKEN=your-line-channel-access-token
LINE_CHANNEL_SECRET=your-line-channel-secret

# Google Sheets API
GOOGLE_SHEETS_SERVICE_ACCOUNT=your-service-account-json
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id

# Email Configuration (Nodemailer SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Alternative Email Services (Optional)
EMAIL_PROVIDER=sendgrid # or aws-ses, mailgun
SENDGRID_API_KEY=your-sendgrid-api-key

# SMS Configuration
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890
```

### 3. Database Setup

```bash
# Create PostgreSQL database
createdb boat_booking

# Run schema
psql -d boat_booking -f database/schema.sql
```

### 4. Development Server

```bash
npm run dev
```

Visit http://localhost:3000 to see the application.

## 📜 Available Scripts

### Development & Build
```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Database Management
```bash
npm run db:init      # Initialize database with schema and sample data
npm run db:reset     # Reset database (delete and reinitialize)
```

### Daily Tracking & Documentation
```bash
npm run daily        # Interactive daily summary generator
npm run daily:py     # Python version with enhanced features
npm run daily:quick  # Quick template creation
npm run weekly       # Weekly summary generator
```

### VS Code Integration
- Use Command Palette (`Cmd+Shift+P`) → "Tasks: Run Task" for GUI access to all automation features

## 🤖 Daily Tracking Automation

This project includes comprehensive automation for daily progress tracking and documentation.

### ⚡ Quick Start Options

#### NPM Scripts (Recommended)
```bash
npm run daily        # Interactive guided daily summary
npm run daily:py     # Python version with enhanced features  
npm run daily:quick  # Instant template creation
npm run weekly       # Weekly summary generator
```

#### VS Code Tasks Integration
1. Open Command Palette (`Cmd+Shift+P`)
2. Type "Tasks: Run Task"
3. Choose from automation options:
   - **Daily Tracking - Interactive** - Full guided experience
   - **Daily Tracking - Python** - Enhanced Python version
   - **Daily Tracking - Quick** - Instant template creation
   - **View Latest Daily Summary** - Open most recent summary
   - **Weekly Summary Generator** - Create weekly rollups

#### Direct Script Execution
```bash
bash scripts/daily-track.sh    # Interactive shell script
python3 scripts/daily_track.py # Python version with features
```

### 🔧 Automation Features

- ✅ **Smart Git Detection** - Automatically detects and shows file changes
- ✅ **Compilation Checking** - Tests build status automatically
- ✅ **Day Counter** - Tracks consecutive development days
- ✅ **Timestamped Files** - Creates organized documentation
- ✅ **VS Code Integration** - Auto-opens created summaries
- ✅ **Git Commits** - Optional automatic commit of summaries
- ✅ **Cross-Platform** - Works on macOS, Linux, Windows
- ✅ **Error Handling** - Graceful failure management

### 📁 Generated Documentation

```
docs/
├── daily-summaries/              # Daily progress tracking
│   └── daily-summary-YYYY-MM-DD-HHMM.md
├── weekly-reports/               # Weekly rollup summaries
│   └── week-XX-YYYY-summary.md
├── development-history/          # Project milestones
│   ├── development-summary-2025-10-16-0900.md
│   └── master-prompt-template-2025-10-16-0900.md
└── daily-tracking-prompt.md      # Manual prompt templates
```

### 🚀 Daily Workflow

#### Morning Routine
```bash
# Review yesterday's progress
npm run daily:view  # View latest summary
npm run dev         # Start development
```

#### End of Day Routine
```bash
# Generate daily summary
npm run daily      # Interactive experience
```

#### Weekly Routine
```bash
# Friday: Generate weekly rollup
npm run weekly
```

### 📊 Example Output

The automation generates comprehensive summaries including:
- **Session Details** - Duration, type, primary focus
- **Accomplishments** - Completed tasks with checkboxes
- **Technical Changes** - Modified files with descriptions
- **Quality Metrics** - Compilation status, performance notes
- **Planning** - Next session priorities and blockers
- **Git Integration** - Automatic change detection and commits

For complete automation setup details, see: `docs/automation-setup-complete.md`

## 🔐 Authentication & User Registration

### 🆕 User Registration (Signup)

**New users can create accounts through our signup system:**

#### 📝 Signup Process
1. **Visit**: `http://localhost:3000/auth/signup`
2. **Fill out the registration form** with required information:
   - Email address (required)
   - Full name (required)
   - Password (minimum 6 characters, required)
   - Phone number (optional)
   - Date of birth (optional)
   - Nationality (optional)
3. **Submit the form** - Account will be created with email verification required
4. **Check your email** for verification link (in development, the link is also shown in console)
5. **Click verification link** to activate your account
6. **Sign in** with your verified account

#### 🔗 Signup Features
- **Email validation** with proper format checking
- **Password strength** requirements (minimum 6 characters)
- **Duplicate email prevention** across all user types
- **Email verification** required before account activation
- **Optional profile information** for enhanced user experience
- **Automatic redirect** to sign-in after successful registration

#### 📧 Email Verification & Notifications
- **24-hour token validity** for email verification
- **Automatic cleanup** of expired tokens
- **Development mode** shows verification URLs for testing
- **Secure token generation** using crypto.randomBytes
- **Verification page** with user-friendly status messages
- **Professional HTML emails** with responsive design
- **Welcome emails** sent after successful verification
- **Resend verification** functionality for expired tokens
- **SMTP integration** via Nodemailer for reliable delivery

#### 📮 Email Configuration
For Gmail SMTP (recommended for development):
1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**: Gmail Settings → Security → App passwords
3. **Configure environment variables**:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-digit-app-password
   ```

For other SMTP providers:
- **Outlook/Hotmail**: `smtp.live.com:587`
- **Yahoo**: `smtp.mail.yahoo.com:587`
- **Custom SMTP**: Use your provider's settings

### 🚀 Test Login Credentials

**⚠️ IMPORTANT: Use these EXACT email addresses for testing**

#### 🏢 B2B Business Users
- **Travel Agency**: 
  - Email: `travel@seasideagency.com`
  - Password: `b2b123`
  - Access: Business partner dashboard with booking management

- **Hotel Partner**: 
  - Email: `reservations@oceanhotel.com`
  - Password: `b2b123`
  - Access: Business partner dashboard with booking management

#### 👤 Regular Individual Users
- **User 1**: 
  - Email: `john.doe@email.com`
  - Password: `user123`
  - Access: Personal booking dashboard

- **User 2**: 
  - Email: `sarah.wilson@email.com`
  - Password: `user123`
  - Access: Personal booking dashboard

#### ⚙️ Admin Users
- **System Administrator**: 
  - Email: `admin@boatbooking.com`
  - Password: `admin123`
  - Access: Full admin dashboard with all features

### 🌐 Login Process
1. **Visit**: `http://localhost:3000/auth/signin`
2. **Copy/paste the exact email** from the credentials above
3. **Enter the corresponding password**
4. **Click Sign In**
5. **System automatically redirects** to the appropriate dashboard based on user type

### 📱 Dashboard URLs
- **Admin Dashboard**: `/admin/dashboard` (inventory, users, analytics)
- **B2B Dashboard**: `/b2b/dashboard` (business bookings, reports)  
- **User Dashboard**: `/user/dashboard` (personal bookings, profile)

### 🔒 Authentication Features
- **Multi-user type system** with automatic role-based routing
- **Secure password hashing** with bcrypt
- **Session management** with NextAuth.js
- **Role-based access control (RBAC)** for different permission levels
- **Database integration** with SQLite (dev) / PostgreSQL (prod)

| Role | Inventory | Bookings | Payments | Reports | Users |
|------|-----------|----------|----------|---------|-------|
| SUPER_ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ |
| INVENTORY_MANAGER | ✅ | View/Edit | ❌ | ✅ | ❌ |
| FINANCE | ❌ | View | ✅ | ✅ | ❌ |
| AGENT | ❌ | View/Edit | ❌ | ❌ | ❌ |

## 🔗 API Endpoints

### Authentication APIs
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "Full Name",
  "phone": "+1234567890",
  "dateOfBirth": "1990-01-01",
  "nationality": "US"
}
```

```http
GET /api/auth/verify-email?token=verification_token
POST /api/auth/verify-email
Content-Type: application/json

{
  "token": "verification_token"
}
```

```http
POST /api/auth/resend-verification
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### Booking Submission
```http
POST /api/booking/submit
Content-Type: application/json

{
  "tourType": "Island Hopping",
  "date": "2024-01-15",
  "time": "09:00",
  "seats": 2,
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "+1234567890"
}
```

### LINE Bot Webhook
```http
POST /api/line
X-Line-Signature: webhook-signature
Content-Type: application/json

{
  "events": [...]
}
```

### PayPal Webhook
```http
POST /api/payment/paypal-webhook
PayPal-Transmission-Id: transmission-id
Content-Type: application/json

{
  "event_type": "PAYMENT.CAPTURE.COMPLETED",
  "resource": {...}
}
```

## 🎯 Core Services

### BookingService
Orchestrates the complete booking workflow:
1. Seat availability verification
2. Customer record management
3. Price calculation
4. PayPal payment creation
5. Google Sheets synchronization
6. Voucher generation
7. Multi-channel notifications

### NotificationService
Handles multi-channel communication:
- **Email**: Booking confirmations, vouchers, reminders
- **SMS**: Urgent notifications and confirmations
- **LINE**: Interactive messages and rich content
- **WhatsApp**: Future integration ready

### PaymentService
Manages PayPal integration:
- Payment creation and capture
- Webhook signature verification
- Transaction status tracking
- Refund processing

### LineService
LINE Bot functionality:
- Message handling and responses
- Rich menu interactions
- Booking flow through chat
- User preference management

## 🚀 Deployment

### Production Checklist

1. **Security**
   - [ ] Change default admin password
   - [ ] Update NEXTAUTH_SECRET with secure random value
   - [ ] Configure proper CORS settings
   - [ ] Enable SSL/TLS certificates

2. **Environment**
   - [ ] Set production database connection
   - [ ] Configure production PayPal credentials
   - [ ] Set up production email service
   - [ ] Configure production domain in environment variables

3. **Database**
   - [ ] Run database migrations
   - [ ] Set up automated backups
   - [ ] Configure connection pooling for scale

4. **Monitoring**
   - [ ] Set up application monitoring
   - [ ] Configure error tracking
   - [ ] Set up log aggregation

---

**Note**: This is a production-ready system with comprehensive features. Ensure all environment variables are properly configured and security measures are in place before deployment.

## 🚀 Features

- **Multi-phase Booking System**: Complete booking workflow from selection to payment
- **LINE Bot Integration**: Interactive chatbot for customer bookings
- **PayPal Payments**: Secure payment processing with webhook handling
- **Google Sheets Sync**: Automatic data synchronization to Google Sheets
- **Admin Dashboard**: RBAC-protected inventory and booking management
- **Real-time Notifications**: Email, SMS, and LINE messaging
- **Inventory Management**: Seat tracking and availability management

## 📁 Project Structure

```
boat-booking-service/
├── app/
│   ├── api/
│   │   ├── line/route.ts                    # LINE Webhook Handler
│   │   ├── booking/submit/route.ts          # Booking Submission API
│   │   └── payment/paypal-webhook/route.ts  # PayPal Webhook Handler
│   ├── (admin)/
│   │   ├── layout.tsx                       # Admin Layout & RBAC
│   │   └── inventory/page.tsx               # Inventory Management
│   ├── booking/pay/[bookingId]/page.tsx     # Payment Page
│   ├── login/page.tsx                       # Authentication Page
│   └── layout.tsx                           # Root Layout
├── components/
│   └── AdminNav.tsx                         # Admin Navigation
├── lib/
│   ├── db.ts                                # PostgreSQL Connection
│   ├── auth.ts                              # NextAuth.js Configuration
│   └── services/
│       ├── inventoryService.ts              # Seat Management Logic
│       ├── bookingService.ts                # Core Booking Logic
│       ├── paypalService.ts                 # Payment Processing
│       ├── notificationService.ts           # Multi-channel Notifications
│       ├── googleSheetService.ts            # Google Sheets Integration
│       └── lineService.ts                   # LINE Bot Logic
├── types/
│   └── booking.d.ts                         # TypeScript Definitions
└── .env.local                               # Environment Configuration
```

## 🛠️ Tech Stack

- **Framework**: Next.js 13+ with App Router
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js
- **Payments**: PayPal SDK
- **Messaging**: LINE Messaging API
- **Styling**: Tailwind CSS
- **Email**: Nodemailer (configurable)
- **SMS**: Twilio (configurable)
- **Sheets**: Google Sheets API

## 📋 Prerequisites

- Node.js 18.x or later
- PostgreSQL database
- PayPal Developer Account
- LINE Developers Account
- Google Cloud Project (for Sheets API)

## ⚙️ Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.local` and update with your credentials:
   ```bash
   # Database
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=boat_booking
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password

   # NextAuth
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_secret_key

   # PayPal
   PAYPAL_CLIENT_ID=your_paypal_client_id
   PAYPAL_CLIENT_SECRET=your_paypal_client_secret
   PAYPAL_ENVIRONMENT=sandbox

   # LINE Bot
   LINE_CHANNEL_ACCESS_TOKEN=your_line_token
   LINE_CHANNEL_SECRET=your_line_secret

   # Google Sheets
   GOOGLE_SERVICE_ACCOUNT_KEY=path/to/service-account.json
   GOOGLE_SPREADSHEET_ID=your_spreadsheet_id
   ```

3. **Set up database schema**:
   ```sql
   -- Create tables for inventory, bookings, users, etc.
   -- (Schema scripts to be added in database/schema.sql)
   ```

## 🚀 Development

1. **Start development server**:
   ```bash
   npm run dev
   ```

2. **Build for production**:
   ```bash
   npm run build
   ```

3. **Run production server**:
   ```bash
   npm start
   ```

## 📱 API Endpoints

### Booking APIs
- `POST /api/booking/submit` - Submit new booking
- `GET /api/booking/[id]` - Get booking details

### Payment APIs
- `POST /api/payment/paypal-webhook` - PayPal webhook handler

### LINE Bot
- `POST /api/line` - LINE webhook handler

## 🔐 Authentication & Authorization

The system uses NextAuth.js for authentication with role-based access control:

- **Public**: Booking pages, payment pages
- **Admin**: Inventory management, booking overview
- **Manager**: Booking management, reports
- **Staff**: Limited booking operations

## 🌟 Implementation Phases

### Phase 1: Foundation ✅
- Next.js project setup
- TypeScript configuration
- Database connection
- Basic folder structure

### Phase 2: Inventory System ✅
- Seat tracking logic
- Availability management
- Database schema

### Phase 3: Booking System (In Progress)
- Booking submission API
- Google Forms integration
- LINE webhook handler

### Phase 4: Payment Integration (Planned)
- PayPal payment links
- Webhook processing
- Notification system

### Phase 5: Admin Dashboard (Planned)
- RBAC implementation
- Inventory management UI
- Admin navigation

### Phase 6: Frontend Enhancement (Planned)
- Payment status pages
- Booking confirmation flow
- Customer interface

## 🔧 Configuration

### Database Setup
Create PostgreSQL tables for:
- `inventory` - Boat trips and availability
- `bookings` - Customer bookings
- `users` - Admin users
- `line_users` - LINE bot user sessions

### LINE Bot Setup
1. Create LINE Channel in LINE Developers Console
2. Set webhook URL: `https://yourdomain.com/api/line`
3. Configure channel access token and secret

### PayPal Integration
1. Create PayPal app in Developer Dashboard
2. Configure webhook endpoint: `https://yourdomain.com/api/payment/paypal-webhook`
3. Set up sandbox/live credentials

### Google Sheets Integration
1. Create Google Cloud Project
2. Enable Google Sheets API
3. Create service account and download key
4. Share spreadsheet with service account email

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review environment configuration
- Verify database connections
- Test API endpoints individually

## 📝 TODO

- [ ] Complete database schema
- [ ] Implement LINE bot conversation flow
- [ ] Add PayPal payment processing
- [ ] Create admin dashboard components
- [ ] Add comprehensive error handling
- [ ] Implement data validation
- [ ] Add unit tests
- [ ] Set up CI/CD pipeline