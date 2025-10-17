# Test User Credentials for Boat Booking System

## Admin Users
- **Email:** admin@boatbooking.com
- **Password:** admin123
- **Role:** SUPER_ADMIN
- **Access:** Full admin dashboard access

## B2B Users (Business Partners)
### Travel Agency
- **Email:** travel@seasideagency.com
- **Password:** b2b123
- **Company:** Seaside Travel Agency
- **Contact:** John Smith
- **Status:** APPROVED

### Hotel Partner  
- **Email:** reservations@oceanhotel.com
- **Password:** b2b123
- **Company:** Ocean View Hotel
- **Contact:** Maria Garcia
- **Status:** APPROVED

## Regular Users (Individual Customers)
### User 1
- **Email:** john.doe@email.com
- **Password:** user123
- **Name:** John Doe
- **Status:** Email Verified

### User 2
- **Email:** sarah.wilson@email.com
- **Password:** user123
- **Name:** Sarah Wilson
- **Status:** Email Verified

## Login URLs
- **Admin Login:** http://localhost:3000/auth/signin
- **B2B Dashboard:** http://localhost:3000/b2b/dashboard
- **User Dashboard:** http://localhost:3000/user/dashboard

## Database Status
✅ All user tables populated with sample data
✅ Password hashes properly generated with bcrypt
✅ Users are active and verified
✅ B2B users are approved for access