# 🔧 STORAGE POLICIES - SIMPLIFIED VERSION

The storage policies I provided earlier reference a `user_roles` table that doesn't exist yet. Here are **simplified policies** that work with your current database schema:

---

## ✅ Simplified Storage Policies (Use These!)

### Policy 1: SELECT (Read Documents)

**Policy name:** `Allow dive center members to read their documents`  
**Allowed operation:** SELECT  
**Target roles:** `authenticated`  
**USING expression:**

```sql
bucket_id = 'customer-documents' AND 
(storage.foldername(name))[1] = (
  SELECT dive_center_id::text 
  FROM dive_center_members 
  WHERE user_id = auth.uid() AND active = TRUE 
  LIMIT 1
)
```

---

### Policy 2: INSERT (Upload Documents)

**Policy name:** `Allow dive center members to insert their documents`  
**Allowed operation:** INSERT  
**Target roles:** `authenticated`  
**WITH CHECK expression:**

```sql
bucket_id = 'customer-documents' AND 
(storage.foldername(name))[1] = (
  SELECT dive_center_id::text 
  FROM dive_center_members 
  WHERE user_id = auth.uid() AND active = TRUE 
  LIMIT 1
)
```

---

### Policy 3: DELETE (Delete Documents)

**Policy name:** `Allow dive center members to delete their documents`  
**Allowed operation:** DELETE  
**Target roles:** `authenticated`  
**USING expression:**

```sql
bucket_id = 'customer-documents' AND 
(storage.foldername(name))[1] = (
  SELECT dive_center_id::text 
  FROM dive_center_members 
  WHERE user_id = auth.uid() AND active = TRUE 
  LIMIT 1
)
```

---

## 📝 How to Apply

1. **Create the bucket first** (if you haven't):
   - Go to Storage → Create bucket
   - Name: `customer-documents`
   - Public: **NO**

2. **Add each policy**:
   - Click on `customer-documents` bucket
   - Go to **Policies** tab
   - Click **New Policy** → **For full customization**
   - Copy the SQL above for each policy
   - Click **Review** → **Save policy**

---

## ✅ What Changed?

**Old version** (didn't work):
```sql
-- Referenced non-existent user_roles table
(SELECT is_platform_admin FROM user_roles WHERE user_id = auth.uid() LIMIT 1) = TRUE
```

**New version** (works!):
```sql
-- Only checks dive_center_members table
(storage.foldername(name))[1] = (
  SELECT dive_center_id::text 
  FROM dive_center_members 
  WHERE user_id = auth.uid() AND active = TRUE 
  LIMIT 1
)
```

---

## 🎯 Note

These simplified policies:
- ✅ Work with your current database schema
- ✅ Provide proper tenant isolation
- ✅ Allow dive center members to access their documents
- ⚠️ Don't include platform admin override (add later if needed)

**Platform admins** can still access documents via the Supabase Dashboard directly.

---

## 🧪 Test After Applying

1. Login as `diver@test.com`
2. Go to Customers
3. Click on a customer
4. Go to Documents tab
5. Try uploading a file
6. Should work! ✅

---

**Use these simplified policies and the error should be gone!** 🎉
