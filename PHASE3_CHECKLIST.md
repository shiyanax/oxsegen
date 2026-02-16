# ✅ PHASE 3 SETUP CHECKLIST

Use this checklist to ensure Phase 3 is properly set up.

---

## 📋 Pre-Setup Checklist

- [ ] Dev server is running (`npm run dev`)
- [ ] You have access to Supabase Dashboard
- [ ] You know your project ID: `zfwqiufgfgwmfknsjffy`
- [ ] You have the migration files ready

---

## 🗄️ Database Setup

### Step 1: Apply Phase 3 Migration
- [ ] Open [Supabase Dashboard](https://supabase.com/dashboard)
- [ ] Navigate to your `oxsegen` project
- [ ] Click **SQL Editor** in left sidebar
- [ ] Click **New Query**
- [ ] Copy entire contents of `/supabase/migrations/phase3_customers.sql`
- [ ] Paste into SQL Editor
- [ ] Click **Run** (or Cmd/Ctrl + Enter)
- [ ] Verify: "Success. No rows returned" message appears
- [ ] Verify: No error messages

### Step 2: Verify Tables Created
- [ ] Go to **Table Editor** in left sidebar
- [ ] Verify `customers` table exists
- [ ] Verify `customer_flags` table exists
- [ ] Verify `customer_documents` table exists
- [ ] Verify `customer_timeline_events` table exists

---

## 📦 Storage Setup

### Step 3: Create Storage Bucket
- [ ] Go to **Storage** in left sidebar
- [ ] Click **Create a new bucket**
- [ ] Enter bucket name: `customer-documents`
- [ ] Ensure **Public bucket** is **UNCHECKED** (private)
- [ ] Click **Create bucket**
- [ ] Verify bucket appears in list

### Step 4: Apply Storage Policies
- [ ] Click on `customer-documents` bucket
- [ ] Go to **Policies** tab
- [ ] Click **New Policy**

#### Policy 1: SELECT (Read)
- [ ] Click **For full customization**
- [ ] Policy name: `Allow dive center members to read their documents`
- [ ] Allowed operation: **SELECT**
- [ ] Target roles: `authenticated`
- [ ] USING expression:
```sql
bucket_id = 'customer-documents' AND 
((storage.foldername(name))[1] = (SELECT dive_center_id::text FROM dive_center_members WHERE user_id = auth.uid() AND active = TRUE LIMIT 1) OR 
(SELECT is_platform_admin FROM user_roles WHERE user_id = auth.uid() LIMIT 1) = TRUE)
```
- [ ] Click **Review**
- [ ] Click **Save policy**

#### Policy 2: INSERT (Upload)
- [ ] Click **New Policy**
- [ ] Click **For full customization**
- [ ] Policy name: `Allow dive center members to insert their documents`
- [ ] Allowed operation: **INSERT**
- [ ] Target roles: `authenticated`
- [ ] WITH CHECK expression:
```sql
bucket_id = 'customer-documents' AND 
((storage.foldername(name))[1] = (SELECT dive_center_id::text FROM dive_center_members WHERE user_id = auth.uid() AND active = TRUE LIMIT 1) OR 
(SELECT is_platform_admin FROM user_roles WHERE user_id = auth.uid() LIMIT 1) = TRUE)
```
- [ ] Click **Review**
- [ ] Click **Save policy**

#### Policy 3: DELETE
- [ ] Click **New Policy**
- [ ] Click **For full customization**
- [ ] Policy name: `Allow dive center members to delete their documents`
- [ ] Allowed operation: **DELETE**
- [ ] Target roles: `authenticated`
- [ ] USING expression:
```sql
bucket_id = 'customer-documents' AND 
((storage.foldername(name))[1] = (SELECT dive_center_id::text FROM dive_center_members WHERE user_id = auth.uid() AND active = TRUE LIMIT 1) OR 
(SELECT is_platform_admin FROM user_roles WHERE user_id = auth.uid() LIMIT 1) = TRUE)
```
- [ ] Click **Review**
- [ ] Click **Save policy**

### Step 5: Verify Storage Policies
- [ ] Go back to **Policies** tab
- [ ] Verify 3 policies are listed
- [ ] Verify all policies are **enabled** (green toggle)

---

## 🎲 Demo Data (Optional)

### Step 6: Add Demo Customers
- [ ] Go to **SQL Editor**
- [ ] Click **New Query**
- [ ] Copy entire contents of `/supabase/migrations/phase3_demo_data.sql`
- [ ] Paste into SQL Editor
- [ ] Click **Run**
- [ ] Verify: "Successfully created 5 demo customers" message appears
- [ ] Verify: 5 customer IDs are shown

### Step 7: Verify Demo Data
- [ ] Go to **Table Editor**
- [ ] Click on `customers` table
- [ ] Verify 5 customers are listed:
  - [ ] John Smith
  - [ ] Sarah Johnson
  - [ ] Michael Chen
  - [ ] Emma Wilson
  - [ ] Carlos Rodriguez

---

## 🧪 Frontend Testing

### Step 8: Access Customer List
- [ ] Open browser to http://localhost:5174
- [ ] Login with `diver@test.com` / `Test123!`
- [ ] Click **Customers** in sidebar
- [ ] Verify customer list page loads
- [ ] Verify "New Customer" button appears

### Step 9: Test Customer List Features
- [ ] Verify 5 demo customers appear (if you added demo data)
- [ ] Test search by typing "Smith" → John Smith appears
- [ ] Test search by typing "sarah" → Sarah Johnson appears
- [ ] Clear search
- [ ] Click "Medical Pending" filter → 2 customers appear
- [ ] Click "Cert Missing" filter → 2 customers appear
- [ ] Click "Needs Refresher" filter → 1 customer appears
- [ ] Clear all filters

### Step 10: Test Customer Creation
- [ ] Click **New Customer** button
- [ ] Verify create form appears
- [ ] Fill in required fields:
  - [ ] First Name: "Test"
  - [ ] Last Name: "Customer"
- [ ] Fill in optional fields (email, phone, etc.)
- [ ] Click **Create Customer**
- [ ] Verify success toast appears
- [ ] Verify redirect to customer profile

### Step 11: Test Customer Profile
- [ ] Verify profile page loads
- [ ] Verify customer name appears in header
- [ ] Verify 4 tabs appear: Overview, Documents, Flags, Timeline

#### Overview Tab
- [ ] Click **Overview** tab
- [ ] Verify personal information displays
- [ ] Verify contact information displays
- [ ] Click **Edit** button
- [ ] Verify edit form loads
- [ ] Change a field (e.g., phone number)
- [ ] Click **Save Changes**
- [ ] Verify success toast
- [ ] Verify redirect back to profile
- [ ] Verify change is saved

#### Documents Tab
- [ ] Click **Documents** tab
- [ ] Verify upload panel appears with 5 document types
- [ ] Click **Passport/ID** upload button
- [ ] Select a small image file (<5MB)
- [ ] Verify "Uploading..." message appears
- [ ] Verify success toast appears
- [ ] Verify document appears in list
- [ ] Click download icon
- [ ] Verify file downloads/opens
- [ ] Click delete icon
- [ ] Confirm deletion
- [ ] Verify document is removed

#### Flags Tab
- [ ] Click **Flags** tab
- [ ] Verify 3 flag toggles appear
- [ ] Click **Medical Pending** toggle
- [ ] Verify toggle switches on
- [ ] Verify success toast
- [ ] Go back to customer list
- [ ] Verify customer has "Medical" badge
- [ ] Return to profile
- [ ] Click **Flags** tab
- [ ] Toggle **Medical Pending** off
- [ ] Verify toggle switches off

#### Timeline Tab
- [ ] Click **Timeline** tab
- [ ] Verify "No activity yet" placeholder appears
- [ ] Verify message mentions future updates

### Step 12: Test Search & Filters
- [ ] Go back to customer list
- [ ] Test search combinations:
  - [ ] Search by first name
  - [ ] Search by last name
  - [ ] Search by email
  - [ ] Search by phone
- [ ] Test filter combinations:
  - [ ] Medical Pending only
  - [ ] Cert Missing only
  - [ ] Needs Refresher only
  - [ ] Medical + Cert (multiple filters)

---

## 🔐 Security Testing

### Step 13: Test RLS Isolation
- [ ] Create a second dive center (if you haven't already)
- [ ] Create a user for the second dive center
- [ ] Login as second dive center user
- [ ] Go to Customers page
- [ ] Verify you see ZERO customers from first dive center
- [ ] Create a customer for second dive center
- [ ] Verify customer is created
- [ ] Logout
- [ ] Login as first dive center user
- [ ] Verify you see ZERO customers from second dive center

### Step 14: Test Storage Isolation
- [ ] Login as first dive center user
- [ ] Upload a document for a customer
- [ ] Note the customer ID and document path
- [ ] Logout
- [ ] Login as second dive center user
- [ ] Try to access the document URL directly
- [ ] Verify access is denied (403 or 404)

---

## ✅ Final Verification

### Step 15: Complete Functionality Check
- [ ] Customer CRUD works (Create, Read, Update, Delete)
- [ ] Search works (name, email, phone)
- [ ] Filters work (medical, cert, refresher)
- [ ] Document upload works
- [ ] Document download works
- [ ] Document delete works
- [ ] Flag toggles work
- [ ] RLS isolation works
- [ ] Storage isolation works
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Mobile responsive (test on small screen)

---

## 🎉 Success Criteria

**Phase 3 is complete when ALL checkboxes above are checked!**

If any checkbox fails:
1. Check console for errors
2. Verify migration was applied correctly
3. Verify storage bucket and policies exist
4. Check `PHASE3_COMPLETE.md` for troubleshooting

---

## 📝 Notes

Use this space to note any issues or observations:

```
[Your notes here]
```

---

## 🚀 Next Steps

Once all checkboxes are complete:
- [ ] Mark Phase 3 as SHIPPED ✅
- [ ] Begin planning Phase 4 (Bookings & Payments)
- [ ] Celebrate! 🎉

---

**Last Updated:** 2026-02-11
**Phase:** 3 - Customer CRM
**Status:** Ready for Testing
