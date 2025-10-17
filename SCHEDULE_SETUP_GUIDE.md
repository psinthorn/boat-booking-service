# Tour Schedule Management Guide

## Overview
The Tour Schedule Management system allows you to create, edit, and manage tour schedules for your boat booking service. This guide will walk you through setting up schedules for different tour types.

## Accessing Schedule Management

### From Admin Dashboard:
1. Navigate to `http://localhost:3000/admin/dashboard`
2. Click on "Tour Schedules" in the sidebar
3. Click "Open Schedule Manager"

### Direct Access:
- Go directly to `http://localhost:3000/admin/schedules`

## Current Tour Types Available
1. **Island Hopping** - ฿2,500 base price
2. **Sunset Cruise** - ฿3,500 base price  
3. **Fishing Trip** - ฿2,000 base price
4. **Snorkeling Adventure** - ฿1,800 base price

## Available Boats
1. **Speedboat Express** - Capacity: 12 passengers
2. **Longtail Traditional** - Capacity: 8 passengers
3. **Luxury Yacht** - Capacity: 20 passengers
4. **Sunset Dream** - Capacity: 15 passengers
5. **Adventure Seeker** - Capacity: 6 passengers

## How to Create a New Tour Schedule

### Step 1: Click "Add New Schedule"
- Click the blue "Add New Schedule" button at the top right

### Step 2: Fill in Required Information

#### **Tour Type*** (Required)
- Select from existing tour types
- Example: "Snorkeling Adventure"

#### **Boat*** (Required)
- Choose an available boat
- Note: Available spots cannot exceed boat capacity
- Example: "Speedboat Express (Capacity: 12)"

#### **Departure Time*** (Required)
- Set the date and time when the tour starts
- Must be in the future
- Format: YYYY-MM-DD HH:MM
- Example: "2025-10-18 09:00"

#### **Return Time*** (Required)
- Set when the tour returns
- Must be after departure time
- Example: "2025-10-18 17:00"

#### **Available Spots*** (Required)
- Number of available passenger spots
- Cannot exceed boat capacity
- Consider crew space when setting this number
- Example: 10 (for a boat with 12 capacity)

#### **Price per Person*** (Required)
- Set the price in Thai Baht (THB)
- Can be different from base tour type price
- Example: 1800

#### **Status*** (Required)
- **SCHEDULED**: Available for booking
- **CONFIRMED**: Tour is confirmed to run
- **CANCELLED**: Tour is cancelled
- **COMPLETED**: Tour has finished

### Step 3: Save the Schedule
- Click "Create Schedule" to save
- The new schedule will appear in the list below

## Example: Setting up a Snorkeling Adventure

```
Tour Type: Snorkeling Adventure
Boat: Speedboat Express (Capacity: 12)
Departure Time: 2025-10-20 08:00
Return Time: 2025-10-20 12:00
Available Spots: 10
Price per Person: 1800
Status: SCHEDULED
```

This creates a 4-hour snorkeling tour for up to 10 passengers at ฿1,800 per person.

## Managing Existing Schedules

### Viewing Schedules
- All schedules are displayed in a table format
- Shows: Tour Type, Boat, Date & Time, Duration, Spots, Price, Status
- Sorted by date and time

### Editing a Schedule
1. Click the edit icon (pencil) next to any schedule
2. Modify the desired fields
3. Click "Update Schedule" to save changes

### Deleting a Schedule
1. Click the delete icon (trash) next to any schedule
2. Confirm deletion in the popup
3. Schedule will be permanently removed

⚠️ **Warning**: Cannot delete schedules with existing bookings

## Best Practices

### Scheduling Guidelines
- **Plan ahead**: Create schedules at least 1 week in advance
- **Consider weather**: Avoid scheduling during monsoon season
- **Boat maintenance**: Schedule maintenance windows between tours
- **Peak times**: Create more schedules during high season
- **Group sizes**: Consider optimal group sizes for each tour type

### Pricing Strategy
- **Dynamic pricing**: Adjust prices based on demand
- **Seasonal rates**: Higher prices during peak season
- **Group discounts**: Consider different pricing tiers
- **Last-minute deals**: Lower prices for unsold spots

### Capacity Management
- **Safety first**: Always leave room for crew and safety equipment
- **Comfort**: Don't max out capacity for better customer experience
- **Weather contingency**: Have backup plans for weather issues

## Current Sample Schedules

| ID | Tour Type | Boat | Date | Time | Spots | Price |
|----|-----------|------|------|------|-------|-------|
| 1 | Island Hopping | Speedboat Express | Oct 17 | 02:00-10:00 | 10 | ฿2,500 |
| 6 | Snorkeling Adventure | Speedboat Express | Oct 17 | 03:30-07:30 | 8 | ฿1,800 |
| 2 | Island Hopping | Longtail Traditional | Oct 18 | 07:00-15:00 | 6 | ฿2,200 |
| 3 | Sunset Cruise | Luxury Yacht | Oct 19 | 10:00-13:00 | 14 | ฿3,500 |
| 4 | Sunset Cruise | Sunset Dream | Oct 19 | 10:00-13:00 | 12 | ฿3,200 |
| 5 | Fishing Trip | Adventure Seeker | Oct 19 | 23:00-05:00 | 4 | ฿2,800 |

## Troubleshooting

### Common Issues

**"Available spots cannot exceed boat capacity"**
- Solution: Reduce the number of available spots or choose a larger boat

**"Return time must be after departure time"**
- Solution: Check your time settings and ensure return time is later

**"Departure time must be in the future"**
- Solution: Select a date and time that hasn't passed yet

**Schedule not appearing on booking page**
- Check that status is set to "SCHEDULED"
- Verify the departure time is in the future
- Ensure available spots > 0

### Getting Help
- Check server logs for detailed error messages
- Verify database connection
- Contact system administrator for technical issues

## Database Notes
- Schedules are stored in the `tour_schedules` table
- Linked to `tour_types` and `boats` tables
- Bookings reference schedule IDs
- Cannot delete schedules with existing bookings

---

This completes the Tour Schedule Management setup. The system provides a comprehensive interface for managing all aspects of tour scheduling, from basic CRUD operations to advanced filtering and validation.