# 🎯 Create Your Dive Center Test Account

You're absolutely right! You should test as a **regular dive center user**, not as a platform admin.

## 📝 **How to Create a Dive Center Account**

### Step 1: Sign Up
1. **Open**: http://localhost:5174
2. **Click** "Sign Up" or navigate to http://localhost:5174/signup
3. **Fill in the signup form**:
   - Email: `diver@test.com` (or any email you prefer)
   - Password: Choose a password (e.g., `Test123!`)
   - Confirm password
4. **Click** "Create Account"

### Step 2: Create Your Dive Center
After signup, you'll be redirected to the dive center creation page:

1. **Fill in dive center details**:
   - Dive Center Name: `My Test Dive Center`
   - Email: `info@mytestdive.com`
   - Phone: `+960 123-4567`
   - Address: `123 Ocean Street, Maafushi`
2. **Click** "Submit for Approval"

### Step 3: Approve Your Dive Center (As Admin)
Since you need approval, you'll need to:

1. **Log out** from your new account
2. **Log in** as admin (`admin@oxsegen.com`)
3. **Navigate to**: http://localhost:5174/admin/approvals
4. **Find** your dive center in the pending list
5. **Click** "View Details"
6. **Click** "Approve"
7. **Log out** from admin

### Step 4: Log Back In as Dive Center User
1. **Log in** with your dive center email (`diver@test.com`)
2. You should now have access to `/app`
3. **Start testing** Phase 2 features!

---

## ⚡ **Quick Alternative: I Can Create It For You**

If you want, I can create a test user account directly in the database with an already-approved dive center. This will skip the signup/approval flow.

**Would you like me to**:
- **Option A**: Create a ready-to-use test account for you (faster)
- **Option B**: You create it yourself via the signup flow (tests the full flow)

Let me know which you prefer!

---

## 🎯 **Option A: I Create It For You**

If you choose this option, I'll create:
- **Email**: `diver@test.com`
- **Password**: `Test123!` (you can change it after login)
- **Dive Center**: "Ocean Blue Divers" (approved, with demo data)
- **Role**: Owner

Just say "create it for me" and I'll set it up in 30 seconds!

---

## 🎯 **Option B: You Create It Yourself**

Follow the steps above to test the complete signup → approval → onboarding flow.

This is good for testing the full user journey!

---

**What would you prefer?** 🤔
