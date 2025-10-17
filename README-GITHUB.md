# 🚢 Boat Booking Service

A comprehensive boat booking and management system built with **Next.js 15**, **TypeScript**, and **SQLite**. Features include role-based access control (RBAC), admin dashboard, payment processing, and customer management.

![Boat Booking Service](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![SQLite](https://img.shields.io/badge/SQLite-3-lightgrey?style=for-the-badge&logo=sqlite)
![Authentication](https://img.shields.io/badge/NextAuth.js-Ready-green?style=for-the-badge)

## ✨ Features

### 🎯 **Core Functionality**
- **🚢 Boat Fleet Management** - Comprehensive boat inventory and maintenance tracking
- **📅 Tour Scheduling** - Recurring tours with flexible scheduling options
- **👥 Customer Management** - Customer profiles, booking history, and preferences
- **💳 Payment Processing** - Integrated payment system with transaction tracking
- **📊 Analytics Dashboard** - Real-time business insights and reporting

### 🔐 **Authentication & Security**
- **Role-Based Access Control (RBAC)** - 5 permission levels with granular controls
- **NextAuth.js Integration** - Secure authentication with multiple providers
- **Protected Routes** - Middleware-level and client-side route protection
- **Session Management** - Secure JWT-based session handling

### 👨‍💼 **Admin Dashboard**
- **Professional UI** - Clean, responsive admin interface with Tailwind CSS
- **Permission-Based Features** - UI components adapt based on user permissions
- **Profile Management** - Comprehensive user profile and settings management
- **Real-time Updates** - Live data synchronization across the dashboard

### 📱 **User Experience**
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Modern UI Components** - Professional interface with Lucide icons
- **Accessibility** - ARIA-compliant components with keyboard navigation
- **Performance Optimized** - Fast loading with Next.js optimizations

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/boat-booking-service.git
cd boat-booking-service
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. **Initialize the database**
```bash
npm run db:init
npm run db:seed
```

5. **Start the development server**
```bash
npm run dev
```

6. **Open your browser**
Navigate to `http://localhost:3000`

## 🔑 Demo Credentials

### Admin Access
- **URL**: `http://localhost:3000/admin`
- **Email**: `admin@example.com`
- **Password**: `admin123`
- **Role**: Super Admin (Full Access)

### Test Users
- **B2B User**: `business@example.com` / `business123`
- **Regular User**: `user@example.com` / `user123`

## 📁 Project Structure

```
boat-booking-service/
├── app/                          # Next.js 13+ App Router
│   ├── admin/                    # Admin dashboard pages
│   │   ├── boats/               # Boat management
│   │   ├── bookings/            # Booking management
│   │   ├── customers/           # Customer management
│   │   ├── profile/             # Admin profile settings
│   │   └── settings/            # System configuration
│   ├── api/                     # API route handlers
│   │   ├── auth/                # NextAuth.js authentication
│   │   ├── admin/               # Admin API endpoints
│   │   └── booking/             # Booking API endpoints
│   ├── auth/                    # Authentication pages
│   └── booking/                 # Public booking flow
├── components/                   # Reusable React components
│   ├── admin/                   # Admin-specific components
│   ├── auth/                    # Authentication components
│   └── ui/                      # UI components
├── lib/                         # Utility functions and services
│   ├── db.ts                    # Database connection
│   ├── rbac.ts                  # Role-based access control
│   └── services/                # Business logic services
├── hooks/                       # Custom React hooks
├── types/                       # TypeScript type definitions
├── database/                    # Database files and migrations
└── middleware.ts                # Next.js middleware for route protection
```

## 🛡️ Role-Based Access Control (RBAC)

### Permission Levels

| Role | Permissions | Description |
|------|-------------|-------------|
| **Super Admin** | All 30+ permissions | Complete system access and configuration |
| **Admin** | Business operations + limited system config | Full business management capabilities |
| **Manager** | Day-to-day operations | Booking, customer, and tour management |
| **Staff** | Basic operations | Limited booking and customer updates |
| **Viewer** | Read-only access | View-only permissions across all sections |

### Key Permissions
- **Booking Management**: Create, update, cancel, refund bookings
- **Customer Management**: View, create, update, export customer data
- **Fleet Management**: Boat CRUD operations and maintenance tracking
- **Financial Operations**: Payment processing and financial reporting
- **Content Moderation**: Review management and response capabilities
- **System Configuration**: Settings and user management

## 🔧 Configuration

### Environment Variables
```env
# Database
DATABASE_URL="sqlite:database/boat_booking_dev.db"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### Database Configuration
The system uses SQLite for development and supports PostgreSQL for production. Database migrations and seeding scripts are included in the `database/` directory.

## 📊 API Endpoints

### Authentication
- `POST /api/auth/signin` - User authentication
- `GET /api/auth/status` - Check authentication status
- `POST /api/auth/signout` - User logout

### Admin Operations
- `GET /api/admin/boats` - List all boats
- `POST /api/admin/boats` - Create new boat
- `GET /api/admin/bookings` - List all bookings
- `GET /api/admin/customers` - List all customers
- `GET /api/admin/analytics` - Dashboard analytics

### Public API
- `GET /api/boats` - Public boat listings
- `POST /api/booking/submit` - Submit booking request
- `GET /api/schedules` - Available tour schedules

## 🏗️ Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:init      # Initialize database
npm run db:seed      # Seed with sample data
npm run db:reset     # Reset database

# Code Quality
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
```

### Development Workflow

1. **Feature Development**: Create feature branches from `main`
2. **Code Quality**: Use ESLint and TypeScript for code quality
3. **Testing**: Test authentication flows and RBAC permissions
4. **Database**: Use migrations for schema changes
5. **Deployment**: Build and deploy with Vercel or similar platforms

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Connect Repository**
```bash
vercel --prod
```

2. **Environment Variables**
Set up production environment variables in Vercel dashboard

3. **Database**
Configure PostgreSQL for production use

### Docker Deployment

```bash
# Build Docker image
docker build -t boat-booking-service .

# Run container
docker run -p 3000:3000 boat-booking-service
```

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` directory for detailed guides
- **Issues**: Open an issue for bug reports or feature requests
- **Discussions**: Use GitHub Discussions for questions and community support

## 🌟 Acknowledgments

- **Next.js** - The React framework for production
- **NextAuth.js** - Complete open-source authentication solution
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide Icons** - Beautiful & consistent icon toolkit
- **TypeScript** - JavaScript with type safety

---

Built with ❤️ using **Next.js 15** and **TypeScript**