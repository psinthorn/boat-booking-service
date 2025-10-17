# Recurring Daily Tours with Exception Management

This guide explains how to set up daily recurring tours with weather/manual exceptions and multi-date calendar selection for the boat booking system.

## Overview

The recurring tour system allows you to:
- Create daily tour patterns that automatically repeat
- Set specific days of the week for tours (e.g., weekdays only, weekends only, or all days)
- Mark specific dates as "off" for weather, maintenance, or manual reasons
- Use a multi-date calendar to select multiple exception dates at once
- Automatically generate tour schedules based on patterns and exceptions

## Key Features

### 1. Recurring Tour Patterns
- **Daily Schedule Templates**: Create tour patterns with departure/return times
- **Day Selection**: Choose which days of the week the tour runs (Monday-Sunday)
- **Flexible Scheduling**: Set start/end dates for seasonal tours
- **Capacity Management**: Define available spots and pricing per pattern
- **Status Control**: Active, Inactive, or Archived patterns

### 2. Exception Management
- **Multi-Date Selection**: Use calendar interface to select multiple dates at once
- **Exception Reasons**: Categorize why tours are cancelled
  - WEATHER: High winds, rough seas, storms
  - MAINTENANCE: Boat repairs, engine service
  - MANUAL: Private events, staff training
  - HOLIDAY: National holidays, special events
- **Bulk Operations**: Add exceptions for multiple dates simultaneously
- **Easy Removal**: Delete individual exceptions when conditions change

### 3. Smart Schedule Generation
- **Automatic Creation**: Generates tour schedules based on patterns
- **Exception Filtering**: Excludes dates marked as exceptions
- **Real-time Availability**: Shows only available tours to customers
- **Conflict Prevention**: Prevents double-booking boats or exceeding capacity

## Setup Instructions

### Step 1: Create Recurring Patterns

1. Navigate to **Admin Dashboard > Recurring Tours**
2. Click **Add Recurring Pattern**
3. Fill out the pattern form:
   - **Pattern Name**: Descriptive name (e.g., "Morning Snorkeling Daily")
   - **Tour Type**: Select from existing tour types
   - **Boat**: Assign a specific boat
   - **Times**: Set departure and return times
   - **Capacity**: Available spots per tour
   - **Price**: Cost per person
   - **Days of Week**: Select which days the tour runs
   - **Date Range**: Start date (and optional end date)
   - **Status**: Set to Active to begin generating schedules

### Step 2: Manage Exceptions

1. Click **Add Exceptions** from the recurring tours page
2. Select the recurring pattern to add exceptions for
3. Choose the exception reason (Weather, Maintenance, Manual, Holiday)
4. Add optional details explaining the reason
5. Use the calendar to select multiple dates:
   - Click dates to select/deselect them
   - Navigate between months with arrow buttons
   - Selected dates appear highlighted in blue
   - View selected dates list below calendar
6. Click **Add Exceptions** to save

### Step 3: Monitor and Adjust

- **Pattern Overview**: View all recurring patterns in the main table
- **Exception List**: See all current exceptions with dates and reasons
- **Edit Patterns**: Modify times, capacity, or days of week as needed
- **Remove Exceptions**: Delete exceptions when tours can resume

## Example Scenarios

### Scenario 1: Daily Morning Tours with Weather Exceptions

**Setup:**
- Pattern: "Morning Snorkeling" - 9:00 AM to 12:00 PM
- Days: Monday to Sunday (daily)
- Capacity: 12 people
- Price: ฿1,500 per person

**Exception Management:**
- Weather forecast shows storms on Oct 20, 22, 25
- Select all three dates in calendar
- Choose "WEATHER" reason
- Add details: "High winds and rough seas predicted"
- Tours automatically cancelled for those dates

### Scenario 2: Weekday Business Tours

**Setup:**
- Pattern: "Weekday Island Hopping" - 2:00 PM to 6:00 PM  
- Days: Monday to Friday only
- Capacity: 8 people
- Price: ฿2,200 per person

**Exception Management:**
- National holiday on Thursday
- Boat maintenance scheduled for next Monday
- Select both dates, use different reasons
- Tours continue on other weekdays

### Scenario 3: Weekend Sunset Cruises

**Setup:**
- Pattern: "Weekend Sunset Special" - 5:00 PM to 8:00 PM
- Days: Saturday and Sunday only
- Capacity: 20 people  
- Price: ฿1,800 per person

**Exception Management:**
- Private wedding booked for Saturday
- Select the date, choose "MANUAL" reason
- Add details: "Private wedding charter"
- Sunday cruise continues as normal

## Integration with Booking System

### Customer Experience
- Customers see available tours based on active patterns minus exceptions
- Tours show as "Daily" tours in the booking interface
- Automatic availability updates when exceptions are added/removed
- Consistent pricing and timing based on patterns

### Admin Benefits
- Reduced manual schedule creation
- Automatic handling of regular tours
- Quick response to weather/operational changes
- Clear audit trail of exceptions and reasons
- Bulk operations for efficiency

## Best Practices

### Pattern Management
1. **Descriptive Names**: Use clear, descriptive pattern names
2. **Realistic Capacity**: Set conservative capacity limits
3. **Seasonal Patterns**: Use end dates for seasonal tours
4. **Regular Review**: Monitor pattern performance and adjust as needed

### Exception Handling
1. **Timely Updates**: Add exceptions as soon as conditions are known
2. **Clear Reasons**: Use appropriate reason categories
3. **Detailed Notes**: Add explanation details for context
4. **Weather Monitoring**: Check forecasts regularly for weather exceptions
5. **Communication**: Inform customers of cancellations promptly

### Operational Tips
1. **Buffer Time**: Allow time between tours for boat preparation
2. **Backup Plans**: Have alternative tours available during peak exception periods
3. **Staff Training**: Ensure staff understand the system and can make updates
4. **Customer Service**: Have clear policies for handling cancelled tours

## Database Structure

### Recurring Tour Patterns Table
- Pattern metadata (name, times, capacity, pricing)
- Tour type and boat assignments
- Day of week configuration
- Start/end date ranges
- Status management

### Tour Schedule Exceptions Table
- Exception date and pattern reference
- Reason categorization
- Detailed explanations
- Audit trail (who created, when)

### Generated Schedules
- Real-time schedule generation
- Automatic exception filtering
- Integration with existing booking system
- Seamless customer experience

## Troubleshooting

### Common Issues

**Problem**: Tours not showing for customers
- Check pattern status is "ACTIVE"
- Verify selected days of week include target date
- Confirm date is not in exceptions list
- Check start/end date range covers target date

**Problem**: Exception calendar not loading
- Refresh the page
- Check browser console for errors
- Verify recurring pattern is selected

**Problem**: Cannot delete exception
- Check if tours are already booked for that date
- Contact customers before removing recent exceptions
- Use admin override if necessary

### Support and Maintenance

For technical issues or questions about the recurring tour system:
1. Check the admin logs for error messages
2. Verify database connectivity
3. Confirm all recurring patterns have valid boat/tour type assignments
4. Review exception logic in the generated schedules

This system provides a powerful, flexible way to manage daily recurring tours while maintaining the ability to quickly respond to changing conditions through the exception management system.