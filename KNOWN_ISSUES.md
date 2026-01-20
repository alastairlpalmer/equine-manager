# Known Issues & Setup Gotchas

## CRITICAL - Must Fix Before Use

### 1. Email Confirmation Must Be Disabled ⚠️
**Location:** Supabase Dashboard → Authentication → Providers → Email
**Problem:** If "Confirm email" is enabled, users can register but can't log in
**Fix:** Disable the "Confirm email" toggle

### 2. First Admin User Requires Manual SQL ⚠️
**Problem:** No users exist initially, and you can't invite without being logged in
**Fix:** Create user in Supabase Auth dashboard, then run:
```sql
INSERT INTO user_profiles (id, email, full_name, role)
VALUES ('YOUR-UUID', 'your@email.com', 'Your Name', 'admin');
```

### 3. Run SQL Schemas In Order ⚠️
**Problem:** Schema files have dependencies
**Fix:** Run in this exact order:
1. `schema.sql`
2. `schema-herds.sql` 
3. `schema-auth.sql`

---

## MEDIUM - Workarounds Available

### 4. Modal Click-Outside-to-Close May Not Work
**Location:** `src/components/ui/Modal.tsx`
**Problem:** CSS z-index layering may prevent click events from reaching backdrop
**Workaround:** Use Escape key or X button to close modals
**Status:** Needs testing - may work fine in browser

### 5. Orphaned Auth User if Registration Fails Midway
**Location:** `src/lib/supabase.ts` - `registerWithInvitation()`
**Problem:** If signUp succeeds but accept_invitation fails, auth user exists without profile
**Workaround:** Delete orphaned user from Supabase Auth dashboard, create new invitation
**Status:** Rare edge case

### 6. Missing Profile Fallback Shows "staff" Role
**Location:** `src/components/layout/AppLayout.tsx`
**Problem:** If user_profiles row is missing, user shows as "staff" regardless of actual role
**Impact:** Non-admin won't see "Manage Users" which is correct, but it's a silent failure
**Status:** Defensive code added, should self-correct once profile is created

---

## LOW - Nice to Know

### 7. Middleware Deprecation Warning
**Message:** `The "middleware" file convention is deprecated. Please use "proxy" instead`
**Impact:** None currently - middleware still works
**Status:** Future Next.js versions may require migration

### 8. Duplicate Type Definition
**Location:** `src/lib/types.ts`
**Problem:** `LivestockDetailsWithHerd` is redundant (fields already in `LivestockDetails`)
**Impact:** None - just code clutter

### 9. Currency Hardcoded to GBP
**Location:** `src/lib/utils.ts` - `formatCurrency()`
**Problem:** Currency symbol and format locked to British Pounds
**Workaround:** Edit the function if you need different currency

---

## Setup Verification Checklist

After setup, verify these work:

- [ ] Visit `/login` - see clean login form (no sidebar)
- [ ] Log in with admin user - redirected to dashboard
- [ ] Dashboard loads with 0 counts (no errors)
- [ ] Click user menu (bottom-left) - see "Manage Users"
- [ ] Create an invitation - link copies to clipboard
- [ ] Open invitation link in incognito - see registration form
- [ ] Complete registration - auto-logged in, see dashboard
- [ ] Original admin still sees new user in "Manage Users"

---

## If Something Goes Wrong

### "Invalid login credentials"
- Check user exists in Supabase Auth → Users
- Check user_profiles row exists with matching UUID
- Check password is correct (min 6 chars for Supabase)

### "Email not confirmed" or stuck after registration
- Email confirmation is enabled - disable it
- May need to delete user and re-invite

### "permission denied for function"
- `schema-auth.sql` GRANT statements didn't run
- Re-run the entire `schema-auth.sql` file

### Dashboard shows error / blank
- Check browser console for actual error
- Verify `.env.local` has correct Supabase URL and anon key
- Check Supabase project is awake (free tier pauses)

### Can't see "Manage Users" option
- Your user_profiles.role is not 'admin'
- Fix: `UPDATE user_profiles SET role = 'admin' WHERE email = 'your@email.com';`
