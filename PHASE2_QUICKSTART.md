# Phase 2 Quick Start Guide

## Prerequisites
- Supabase project set up
- Database connection established
- User authenticated

## Step 1: Run the Database Migration

### Option A: Using Supabase Dashboard (Recommended)
1. Open your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy the entire contents of `supabase/migrations/phase2_setup.sql`
5. Paste into the SQL editor
6. Click **Run** to execute the migration
7. Verify all tables were created successfully

### Option B: Using Supabase CLI
```bash
# If you have Supabase CLI installed
supabase db push
```

## Step 2: Create Storage Buckets

### In Supabase Dashboard:
1. Navigate to **Storage**
2. Click **New Bucket**
3. Create bucket: `dive-center-logos`
   - Name: `dive-center-logos`
   - Public: No (private)
   - Click **Create**
4. Create bucket: `product-images`
   - Name: `product-images`
   - Public: No (private)
   - Click **Create**

### Set Storage Policies:
After creating buckets, run these SQL commands in the SQL Editor:

```sql
-- Policies for dive-center-logos bucket
CREATE POLICY "Users can upload their dive center logo"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'dive-center-logos' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

CREATE POLICY "Users can view their dive center logo"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'dive-center-logos' AND ((storage.foldername(name))[1] = get_my_dive_center_id()::text OR is_platform_admin()));

CREATE POLICY "Users can update their dive center logo"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'dive-center-logos' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

CREATE POLICY "Users can delete their dive center logo"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'dive-center-logos' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

-- Policies for product-images bucket
CREATE POLICY "Users can upload their product images"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'product-images' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

CREATE POLICY "Users can view their product images"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'product-images' AND ((storage.foldername(name))[1] = get_my_dive_center_id()::text OR is_platform_admin()));

CREATE POLICY "Users can update their product images"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'product-images' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);

CREATE POLICY "Users can delete their product images"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'product-images' AND (storage.foldername(name))[1] = get_my_dive_center_id()::text);
```

## Step 3: Verify Installation

### Check Tables:
Run this query to verify all tables exist:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'dive_center_settings',
    'dive_center_profile',
    'booking_rules',
    'operation_defaults',
    'boats',
    'dive_sites',
    'trip_templates',
    'products',
    'onboarding_state'
)
ORDER BY table_name;
```

You should see all 9 tables listed.

### Check RLS Policies:
```sql
SELECT tablename, policyname 
FROM pg_policies 
WHERE tablename IN (
    'dive_center_settings',
    'dive_center_profile',
    'booking_rules',
    'operation_defaults',
    'boats',
    'dive_sites',
    'trip_templates',
    'products',
    'onboarding_state'
)
ORDER BY tablename, policyname;
```

You should see 4 policies per table (SELECT, INSERT, UPDATE, DELETE).

## Step 4: Initialize Default Data

For each dive center, run:
```sql
SELECT ensure_phase2_defaults('YOUR_DIVE_CENTER_ID');
```

This will create default records for:
- `dive_center_settings`
- `dive_center_profile`
- `booking_rules`
- `operation_defaults`
- `onboarding_state`

## Step 5: Test the Application

1. **Start the dev server** (if not already running):
   ```bash
   npm run dev
   ```

2. **Navigate to the app**:
   - Open http://localhost:5174 (or whatever port Vite is using)
   - Log in as a dive center user

3. **Test the onboarding flow**:
   - Navigate to `/app/onboarding`
   - You should see the onboarding checklist
   - Click through each step

4. **Test settings**:
   - Navigate to `/app/settings`
   - Try each tab (Profile, Units, Booking, Defaults)
   - Save some data
   - Verify it persists

5. **Test setup pages**:
   - Navigate to `/app/setup/boats`
   - Add a boat
   - Edit it
   - Delete it
   - Repeat for dive sites, trip templates, and products

## Step 6: Add Demo Data (Optional)

Run these SQL commands to add sample data:

```sql
-- Sample boats
INSERT INTO boats (dive_center_id, name, registration_no, capacity, active)
VALUES 
    ('YOUR_DIVE_CENTER_ID', 'Ocean Explorer', 'MV-001', 25, true),
    ('YOUR_DIVE_CENTER_ID', 'Blue Lagoon', 'MV-002', 20, true),
    ('YOUR_DIVE_CENTER_ID', 'Sea Breeze', 'MV-003', 15, false);

-- Sample dive sites
INSERT INTO dive_sites (dive_center_id, name, island, atoll, difficulty, max_depth_m, current_level, active)
VALUES 
    ('YOUR_DIVE_CENTER_ID', 'Manta Point', 'Maafushi', 'South Male', 'intermediate', 25, 'medium', true),
    ('YOUR_DIVE_CENTER_ID', 'Shark Reef', 'Gulhi', 'South Male', 'advanced', 30, 'high', true),
    ('YOUR_DIVE_CENTER_ID', 'Coral Garden', 'Maafushi', 'South Male', 'beginner', 15, 'low', true);

-- Sample trip templates
INSERT INTO trip_templates (dive_center_id, name, start_time, end_time, default_capacity, requires_boat, active)
VALUES 
    ('YOUR_DIVE_CENTER_ID', '2-Tank Morning Dive', '08:00', '12:00', 20, true, true),
    ('YOUR_DIVE_CENTER_ID', 'Sunset Dive', '16:00', '18:00', 15, true, true),
    ('YOUR_DIVE_CENTER_ID', 'Shore Dive', '10:00', '11:00', 10, false, true);

-- Sample products
INSERT INTO products (dive_center_id, type, name, description, price, duration_minutes, active)
VALUES 
    ('YOUR_DIVE_CENTER_ID', 'dive', 'Fun Dive', 'Single recreational dive', 50.00, 60, true),
    ('YOUR_DIVE_CENTER_ID', 'dive', '2-Tank Dive', 'Two dives with surface interval', 90.00, 240, true),
    ('YOUR_DIVE_CENTER_ID', 'course', 'Open Water Course', 'PADI Open Water certification', 450.00, 2880, true),
    ('YOUR_DIVE_CENTER_ID', 'rental', 'Full Equipment Set', 'Complete dive gear rental', 25.00, 60, true),
    ('YOUR_DIVE_CENTER_ID', 'retail', 'Dive Computer', 'Suunto dive computer', 350.00, null, true);
```

Replace `'YOUR_DIVE_CENTER_ID'` with your actual dive center UUID.

## Troubleshooting

### Issue: "get_my_dive_center_id() does not exist"
**Solution**: Make sure you've run the Phase 1 migration that creates this function.

### Issue: "is_platform_admin() does not exist"
**Solution**: Make sure you've run the Phase 1 migration that creates this function.

### Issue: "No dive center membership found"
**Solution**: Ensure the user has a record in `dive_center_members` table linking them to a dive center.

### Issue: Storage upload fails
**Solution**: 
1. Verify storage buckets exist
2. Check storage policies are applied
3. Ensure user has valid dive center membership

### Issue: RLS blocks all queries
**Solution**:
1. Check that `get_my_dive_center_id()` returns a valid UUID
2. Verify user is authenticated
3. Check `dive_center_members` table has correct data

## Success Criteria

✅ All 9 tables created  
✅ All RLS policies active  
✅ Storage buckets created with policies  
✅ Default data initialized  
✅ Onboarding page loads  
✅ Settings page loads all tabs  
✅ Can create/edit/delete boats  
✅ Can create/edit/delete dive sites  
✅ Can create/edit/delete trip templates  
✅ Can create/edit/delete products  
✅ Onboarding progress updates correctly  

## Next Steps

After Phase 2 is working:
- Add more demo data for testing
- Test with multiple dive centers (tenant isolation)
- Implement Phase 3 features (bookings, customers, etc.)
- Add image upload for products
- Add map picker for dive site coordinates
- Implement bulk import/export

---

**Need help?** Check the `PHASE2_SUMMARY.md` for detailed implementation notes.
