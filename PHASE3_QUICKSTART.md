# 🚀 PHASE 3 QUICK START

## ⚡ 3-Minute Setup

### 1. Apply Database Migration (1 min)

**Copy SQL from:** `/supabase/migrations/phase3_customers.sql`

1. Open [Supabase Dashboard](https://supabase.com/dashboard)
2. Go to **SQL Editor**
3. Paste the Phase 3 SQL
4. Click **Run**

### 2. Create Storage Bucket (1 min)

1. Go to **Storage** → **Create bucket**
2. Name: `customer-documents`
3. Public: **NO**
4. Click **Create**

### 3. Apply Storage Policies (1 min)

Click on `customer-documents` bucket → **Policies** → **New Policy**

**Create 3 policies** (use templates below):

#### SELECT Policy
```sql
bucket_id = 'customer-documents' AND 
((storage.foldername(name))[1] = (SELECT dive_center_id::text FROM dive_center_members WHERE user_id = auth.uid() AND active = TRUE LIMIT 1) OR 
(SELECT is_platform_admin FROM user_roles WHERE user_id = auth.uid() LIMIT 1) = TRUE)
```

#### INSERT Policy
```sql
bucket_id = 'customer-documents' AND 
((storage.foldername(name))[1] = (SELECT dive_center_id::text FROM dive_center_members WHERE user_id = auth.uid() AND active = TRUE LIMIT 1) OR 
(SELECT is_platform_admin FROM user_roles WHERE user_id = auth.uid() LIMIT 1) = TRUE)
```

#### DELETE Policy
```sql
bucket_id = 'customer-documents' AND 
((storage.foldername(name))[1] = (SELECT dive_center_id::text FROM dive_center_members WHERE user_id = auth.uid() AND active = TRUE LIMIT 1) OR 
(SELECT is_platform_admin FROM user_roles WHERE user_id = auth.uid() LIMIT 1) = TRUE)
```

---

## 🎯 Add Demo Data (Optional)

**Copy SQL from:** `/supabase/migrations/phase3_demo_data.sql`

1. Go to **SQL Editor**
2. Paste the demo data SQL
3. Click **Run**

**Result:** 5 test customers with different flags

---

## ✅ Test It!

### Login
```
Email: diver@test.com
Password: Test123!
```

### Test Flow
1. Go to http://localhost:5174/app/customers
2. See 5 demo customers (if you added demo data)
3. Click "New Customer" → Create a customer
4. Click on a customer → View profile
5. Upload a document (passport, cert card, etc.)
6. Toggle flags (medical, cert, refresher)
7. Search by name/email/phone
8. Filter by flags

---

## 🎨 Features to Test

### ✅ Customer List
- Search (name, email, phone)
- Filter by flags
- Click to view profile
- "New Customer" button

### ✅ Customer Profile
- **Overview tab**: Personal info, contact, emergency contact
- **Documents tab**: Upload/download/delete documents
- **Flags tab**: Toggle medical/cert/refresher flags
- **Timeline tab**: Empty placeholder (ready for Phase 4)

### ✅ Customer Create/Edit
- Personal information
- Contact information
- Emergency contact
- Notes

---

## 🐛 Troubleshooting

### Can't see customers?
- ✅ Check migration applied successfully
- ✅ Verify you're logged in as `diver@test.com`
- ✅ Check console for errors

### Can't upload documents?
- ✅ Verify storage bucket exists
- ✅ Check storage policies are applied
- ✅ Try a smaller file (<10MB)

### See "No customers found"?
- ✅ This is normal if you haven't added demo data
- ✅ Click "New Customer" to create one

---

## 📊 Demo Data Summary

If you added demo data, you'll have:

1. **John Smith** - 🟡 Medical Pending
2. **Sarah Johnson** - 🔴 Cert Missing
3. **Michael Chen** - 🔵 Needs Refresher
4. **Emma Wilson** - ✅ All Clear
5. **Carlos Rodriguez** - 🟡🔴 Medical + Cert

---

## 🎉 You're Ready!

**Phase 3 is complete!** Your dive center can now manage customers, documents, and flags.

**Next:** Phase 4 will add bookings, payments, and customer portal.

---

## 📚 Full Documentation

See `PHASE3_COMPLETE.md` for:
- Detailed setup instructions
- Complete testing checklist
- Security details
- Troubleshooting guide
- Architecture overview
