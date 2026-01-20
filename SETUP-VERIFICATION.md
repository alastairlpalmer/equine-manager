# Pre-Launch Bug Check & Setup Verification

## ✅ Issues Fixed in This Review

| # | Issue | Severity | Status |
|---|-------|----------|--------|
| 1 | Login page had AppLayout sidebar | 🔴 Critical | Fixed - Added template.tsx |
| 2 | Missing GRANT on RPC functions | 🔴 Critical | Fixed - Added GRANTs to schema |
| 3 | full_name not saved to profile | 🔴 Critical | Fixed - Updated accept_invitation |
| 4 | Profile missing = crash | 🟡 Medium | Fixed - Fallback in AppLayout |
| 5 | README step numbering | 🟢 Minor | Fixed |

## ⚠️ Setup Requirements (Not Bugs - User Must Do)

### 1. DISABLE EMAIL CONFIRMATION (Critical!)
**Location**: Supabase Dashboard > Authentication > Providers > Email

If you skip this:
- User signs up successfully 
- Cannot log in (gets "Email not confirmed" error)
- No confirmation email is sent (we don't use that flow)

### 2. Create First Admin User (Two Steps!)
You must do BOTH:

**Step A**: Create auth user
```
Supabase > Authentication > Users > Add user
Email: your@email.com
Password: (your password)
```

**Step B**: Create profile row
```sql
INSERT INTO user_profiles (id, email, full_name, role)
VALUES (
    'COPY-UUID-FROM-USERS-TABLE',
    'your@email.com', 
    'Your Name',
    'admin'  -- Must be 'admin' to invite others!
);
```

If you only do Step A:
- You can log in ✓
- Sidebar shows "User" with undefined role
- App works but you have no admin access
- Can't invite other users

### 3. Run SQL Schemas in Order
Must be: schema.sql → schema-herds.sql → schema-auth.sql

If wrong order:
- schema-auth.sql references `update_updated_at()` function from schema.sql
- schema-herds.sql alters `livestock` table from schema.sql

## 🧪 Test Checklist After Setup

### Login Flow
- [ ] Visit http://localhost:3000 → redirected to /login
- [ ] Can see login form (no sidebar)
- [ ] Enter wrong password → shows error toast
- [ ] Enter correct credentials → redirected to dashboard
- [ ] Dashboard shows your name in sidebar

### Admin Functions
- [ ] Click user icon → see "Manage Users" option
- [ ] Go to Manage Users page
- [ ] Click "Invite User"
- [ ] Enter test email → "Send Invitation"
- [ ] Copy invitation link
- [ ] Open link in incognito window → see registration form

### Registration Flow (Incognito)
- [ ] Link shows "You've been invited to join"
- [ ] Shows correct email
- [ ] Fill form and submit
- [ ] Redirected to dashboard
- [ ] User shows in Manage Users list

### Data Access
- [ ] Can create a field
- [ ] Can create an owner  
- [ ] Can create livestock
- [ ] Can view dashboard stats

## 🔍 Potential Gotchas

### 1. Browser Cache Issues
If you see stale data or weird behavior:
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```
Also clear browser cache/cookies for localhost.

### 2. Supabase RLS Blocking Data
The main data tables (livestock, fields, etc.) do NOT have RLS enabled.
If you enable RLS without adding policies, all queries will return empty.

### 3. Invitation Expiry
Invitations expire after 7 days. If link doesn't work:
- Check if expired in Manage Users page
- Delete and create new invitation

### 4. Concurrent Registration
If two people try to register with the same invitation token simultaneously:
- First one succeeds
- Second gets "already used" error
- This is correct behavior (token can only be used once)

### 5. Password Requirements
Supabase default: minimum 6 characters
Our form: minimum 8 characters (validated client-side)

## 📋 Complete Setup Verification

Run through this checklist:

```
[ ] 1. Supabase project created
[ ] 2. schema.sql executed successfully
[ ] 3. schema-herds.sql executed successfully  
[ ] 4. schema-auth.sql executed successfully
[ ] 5. Email confirmation DISABLED in Supabase
[ ] 6. Auth user created in Supabase dashboard
[ ] 7. user_profiles row inserted with role='admin'
[ ] 8. .env.local has correct SUPABASE_URL
[ ] 9. .env.local has correct SUPABASE_ANON_KEY
[ ] 10. npm install completed
[ ] 11. npm run dev starts without errors
[ ] 12. Can log in with admin user
[ ] 13. Can see "Manage Users" in user menu
[ ] 14. Can create invitation
[ ] 15. Invitation link works in incognito
```

If all 15 items pass, you're good to go!
