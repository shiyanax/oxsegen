# Phase 2 Testing Guide

## ✅ Setup Complete!

All Phase 2 components have been successfully deployed:
- ✅ Database migration applied
- ✅ All 9 tables created with RLS policies
- ✅ Demo data added
- ✅ Application running on http://localhost:5174

## 🧪 Testing Checklist

### 1. Login & Access
- [ ] Navigate to http://localhost:5174
- [ ] Log in with a dive center user account
- [ ] Verify you're redirected to `/app`

### 2. Onboarding Page (`/app/onboarding`)
**URL**: http://localhost:5174/app/onboarding

**Expected Elements**:
- Progress bar showing 0% (or current completion)
- 8 task cards:
  1. Business Profile
  2. Currency & Units
  3. Booking Rules
  4. Operation Defaults
  5. Add Boats
  6. Add Dive Sites
  7. Trip Templates
  8. Product Catalog
- Each card should have:
  - Icon
  - Title
  - Description
  - Completion status (checkmark or circle)
  - Clickable link to relevant page

**Test Actions**:
- [ ] Click on "Business Profile" → Should navigate to `/app/settings?tab=profile`
- [ ] Click on "Add Boats" → Should navigate to `/app/setup/boats`
- [ ] Verify progress bar updates as tasks are completed

### 3. Settings Page (`/app/settings`)
**URL**: http://localhost:5174/app/settings

#### Tab 1: Business Profile
**Test Actions**:
- [ ] Fill in legal name, display name, email, phone
- [ ] Add address, island, atoll
- [ ] Click "Save Profile"
- [ ] Verify toast notification appears
- [ ] Refresh page and verify data persists

#### Tab 2: Currency & Units
**Test Actions**:
- [ ] Change currency code (e.g., USD → EUR)
- [ ] Select tax mode (VAT, GST, etc.)
- [ ] Set tax percentage
- [ ] Change units (depth, pressure, temperature)
- [ ] Click "Save Settings"
- [ ] Verify toast notification
- [ ] Refresh and verify persistence

#### Tab 3: Booking Rules
**Test Actions**:
- [ ] Set booking cutoff hours
- [ ] Select deposit mode (none/percent/fixed)
- [ ] Enter deposit value
- [ ] Add cancellation policy text
- [ ] Set no-show fee
- [ ] Click "Save Booking Rules"
- [ ] Verify toast and persistence

#### Tab 4: Defaults & Ratios
**Test Actions**:
- [ ] Set default boat capacity
- [ ] Set guide to diver ratio
- [ ] Set instructor to student ratio
- [ ] Set max depth limit
- [ ] Click "Save Defaults"
- [ ] Verify toast and persistence

### 4. Boats Page (`/app/setup/boats`)
**URL**: http://localhost:5174/app/setup/boats

**Expected Elements**:
- Page header with "Add Boat" button
- Grid of boat cards (3 demo boats should be visible)
- Each card shows:
  - Boat icon
  - Name and registration number
  - Active/Inactive badge
  - Capacity
  - Edit and Delete buttons

**Test Actions**:
- [ ] Click "Add Boat" button
- [ ] Fill in modal form:
  - Name: "Test Boat"
  - Registration: "TEST-001"
  - Capacity: 30
  - Active: checked
  - Notes: "Test notes"
- [ ] Click "Create"
- [ ] Verify new boat appears in grid
- [ ] Click "Edit" on a boat
- [ ] Modify name
- [ ] Click "Update"
- [ ] Verify changes appear
- [ ] Click "Delete" on test boat
- [ ] Confirm deletion
- [ ] Verify boat is removed

### 5. Dive Sites Page (`/app/setup/dive-sites`)
**URL**: http://localhost:5174/app/setup/dive-sites

**Expected Elements**:
- Page header with "Add Site" button
- Grid of dive site cards (4 demo sites should be visible)
- Each card shows:
  - Map pin icon
  - Site name and location
  - Difficulty badge (colored)
  - Max depth
  - Active/Inactive badge
  - Edit and Delete buttons

**Test Actions**:
- [ ] Click "Add Site"
- [ ] Fill in modal form:
  - Name: "Test Site"
  - Island: "Test Island"
  - Atoll: "Test Atoll"
  - Latitude: 4.175496
  - Longitude: 73.509347
  - Difficulty: Intermediate
  - Max Depth: 25m
  - Current Level: Medium
  - Active: checked
- [ ] Click "Create"
- [ ] Verify new site appears
- [ ] Test Edit functionality
- [ ] Test Delete functionality
- [ ] Verify difficulty badge colors:
  - Beginner: Green
  - Intermediate: Amber
  - Advanced: Red

### 6. Trip Templates Page (`/app/setup/trip-templates`)
**URL**: http://localhost:5174/app/setup/trip-templates

**Expected Elements**:
- Page header with "Add Template" button
- Grid of template cards (4 demo templates should be visible)
- Each card shows:
  - Calendar icon
  - Template name
  - Time range
  - Capacity
  - Active/Inactive badge
  - Edit and Delete buttons

**Test Actions**:
- [ ] Click "Add Template"
- [ ] Fill in modal form:
  - Name: "Test Template"
  - Start Time: 14:00
  - End Time: 16:00
  - Capacity: 15
  - Default Boat: Select from dropdown
  - Requires Boat: checked
  - Active: checked
- [ ] Click "Create"
- [ ] Verify new template appears
- [ ] Test Edit functionality
- [ ] Test Delete functionality
- [ ] Verify boat dropdown shows demo boats

### 7. Products Page (`/app/setup/products`)
**URL**: http://localhost:5174/app/setup/products

**Expected Elements**:
- Page header with "Add Product" button
- Type filter tabs (All, Dives, Courses, Rentals, Retail, Rooms)
- Grid of product cards (10 demo products should be visible)
- Each card shows:
  - Package icon
  - Product name
  - Type badge (colored)
  - Active/Inactive badge
  - Price
  - Duration (if applicable)
  - Edit and Delete buttons

**Test Actions**:
- [ ] Click each filter tab and verify products filter correctly
- [ ] Click "Add Product"
- [ ] Fill in modal form:
  - Type: Dive
  - Name: "Test Dive"
  - Price: 75.00
  - SKU: "TEST-001"
  - Duration: 90 minutes
  - Capacity: 12
  - Tax Behavior: Default
  - Description: "Test description"
  - Active: checked
- [ ] Click "Create"
- [ ] Verify new product appears
- [ ] Filter by "Dives" and verify test product shows
- [ ] Test Edit functionality
- [ ] Test Delete functionality
- [ ] Verify type badge colors:
  - Dive: Blue
  - Course: Purple
  - Rental: Amber
  - Retail: Green
  - Room: Pink

### 8. Navigation Testing
**Test Actions**:
- [ ] Click each sidebar menu item
- [ ] Verify active state highlights correctly
- [ ] Verify all routes load without errors
- [ ] Test mobile responsive menu (resize browser)

### 9. Onboarding Progress
**Test Actions**:
- [ ] Complete all settings tabs
- [ ] Add at least one boat
- [ ] Add at least one dive site
- [ ] Add at least one trip template
- [ ] Add at least one product
- [ ] Return to `/app/onboarding`
- [ ] Verify all tasks show as complete (checkmarks)
- [ ] Verify progress bar shows 100%

### 10. Data Persistence
**Test Actions**:
- [ ] Make changes in each module
- [ ] Refresh the browser
- [ ] Verify all changes persist
- [ ] Log out and log back in
- [ ] Verify data still exists

### 11. Error Handling
**Test Actions**:
- [ ] Try to create a boat without a name → Should show validation error
- [ ] Try to create a product without a price → Should show validation error
- [ ] Try to save settings with invalid tax percentage → Should show error
- [ ] Verify toast notifications appear for all errors

### 12. Mobile Responsiveness
**Test Actions**:
- [ ] Resize browser to mobile width (< 640px)
- [ ] Verify all pages are readable
- [ ] Verify cards stack vertically
- [ ] Verify forms are usable
- [ ] Verify modals fit on screen
- [ ] Verify tabs become scrollable
- [ ] Verify sidebar navigation works

## 🐛 Known Issues to Watch For

1. **RLS Errors**: If you see "No dive center membership found", ensure the user has a record in `dive_center_members` table
2. **Logo Upload**: Storage buckets need to be created manually (see PHASE2_QUICKSTART.md)
3. **Empty States**: If no data exists, verify demo data was added correctly

## 📊 Demo Data Summary

The following demo data has been added to dive center `60810a2d-646c-4232-b851-01371373d69e`:

**Boats** (3):
- Ocean Explorer (MV-001, 25 capacity)
- Blue Lagoon (MV-002, 20 capacity)
- Sea Breeze (MV-003, 15 capacity)

**Dive Sites** (4):
- Manta Point (Intermediate, 25m)
- Shark Reef (Advanced, 30m)
- Coral Garden (Beginner, 15m)
- Turtle Paradise (Beginner, 18m)

**Trip Templates** (4):
- 2-Tank Morning Dive (08:00-12:00)
- Sunset Dive (16:00-18:00)
- Shore Dive (10:00-11:00)
- Night Dive (19:00-20:30)

**Products** (10):
- 2 Dives (Fun Dive, 2-Tank Dive)
- 2 Courses (Open Water, Advanced)
- 2 Rentals (Full Equipment, BCD Only)
- 2 Retail (Dive Computer, Mask & Snorkel)
- 2 Rooms (Standard, Deluxe)

## ✅ Success Criteria

Phase 2 is considered fully functional when:
- [ ] All 8 onboarding tasks can be completed
- [ ] All CRUD operations work for boats, sites, templates, products
- [ ] Settings save and persist correctly
- [ ] Onboarding progress updates automatically
- [ ] No console errors appear
- [ ] All pages are mobile-responsive
- [ ] Toast notifications appear for all actions
- [ ] RLS policies prevent unauthorized access

## 🚀 Next Steps After Testing

1. Create storage buckets for logo and product images
2. Test with multiple dive centers (tenant isolation)
3. Add more demo data for stress testing
4. Implement Phase 3 features (bookings, customers, etc.)
5. Add image upload functionality
6. Add map picker for dive site coordinates
7. Implement bulk import/export

---

**Happy Testing!** 🎉

If you encounter any issues, check the browser console for errors and verify the database migration was applied correctly.
