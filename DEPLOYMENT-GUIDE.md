# Equine Manager - Complete Setup Guide

A step-by-step guide to deploying Equine Manager on Vercel with a Supabase database.

**Time required**: ~30 minutes  
**Difficulty**: Beginner-friendly  
**Prerequisites**: GitHub account, basic familiarity with web browsers

---

## Table of Contents

1. [Part 1: Supabase Setup](#part-1-supabase-setup)
2. [Part 2: Local Development](#part-2-local-development)
3. [Part 3: GitHub Repository](#part-3-github-repository)
4. [Part 4: Vercel Deployment](#part-4-vercel-deployment)
5. [Part 5: Create Your Admin Account](#part-5-create-your-admin-account)
6. [Part 6: Verify Everything Works](#part-6-verify-everything-works)
7. [Common Errors & Solutions](#common-errors--solutions)

---

## Part 1: Supabase Setup

Supabase is your database and authentication provider.

### Step 1.1: Create a Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click **"Start your project"** or **"Sign Up"**
3. Sign up with GitHub (recommended) or email
4. Verify your email if required

### Step 1.2: Create a New Project

1. Click **"New Project"**
2. Fill in the details:
   - **Name**: `equine-manager` (or any name you like)
   - **Database Password**: Generate a strong password and **SAVE IT SOMEWHERE SAFE**
   - **Region**: Choose the closest to your location
3. Click **"Create new project"**
4. Wait 2-3 minutes for the project to provision (you'll see a loading screen)

### Step 1.3: Run the Database Schemas

You need to run 4 SQL files in order. Do NOT skip any or run them out of order.

1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New query"**

**Run Schema 1 of 3 (Main Schema):**

3. Open the file `supabase/schema.sql` from your project
4. Copy the ENTIRE contents
5. Paste into the SQL Editor
6. Click **"Run"** (or press Ctrl/Cmd + Enter)
7. You should see "Success. No rows returned" - this is correct!

**Run Schema 2 of 4 (Herds & Fields):**

8. Click **"New query"** again
9. Open `supabase/schema-herds.sql`
10. Copy, paste, and run
11. Should see "Success" again

**Run Schema 3 of 4 (Authentication):**

12. Click **"New query"** again
13. Open `supabase/schema-auth.sql`
14. Copy, paste, and run
15. Should see "Success" again

**Run Schema 4 of 4 (Extended Features):**

16. Click **"New query"** again
17. Open `supabase/schema-extended.sql`
18. Copy, paste, and run
19. Should see "Success" again

This adds: Multi-yard locations, Vet visits, Farrier records, Worming, Health incidents, Feeding plans, Breeding & foaling records, and Calendar events.

> ⚠️ **Common Error**: "function update_updated_at() does not exist"  
> **Solution**: You ran schema-auth.sql before schema.sql. Drop all tables and start over, running them in the correct order.

### Step 1.4: Configure Authentication (CRITICAL!)

This step is essential. If you skip it, users will not be able to log in.

1. In the left sidebar, click **"Authentication"**
2. Click **"Providers"** in the submenu
3. Find **"Email"** in the list and click on it
4. You'll see several toggles. Find **"Confirm email"**
5. **TURN IT OFF** (toggle should be grey/disabled)
6. Click **"Save"**

![Email confirmation must be OFF](https://i.imgur.com/placeholder.png)

> ⚠️ **Why this matters**: Our app uses invite-only registration. We don't send confirmation emails. If this is ON, users will register successfully but get "Email not confirmed" when trying to log in.

### Step 1.5: Set Up Storage (Optional but Recommended)

This allows uploading passport documents, photos, and health incident images.

1. Click **"Storage"** in the left sidebar
2. Click **"New bucket"**
3. Configure the documents bucket:
   - **Name**: `documents`
   - **Public bucket**: OFF (keep it private)
   - **File size limit**: `10MB` or `10485760` bytes
   - **Allowed MIME types**: `image/*,application/pdf`
4. Click **"Create bucket"**

5. Click **"New bucket"** again
6. Configure the health photos bucket:
   - **Name**: `health-photos`
   - **Public bucket**: OFF (keep it private)
   - **File size limit**: `5MB` or `5242880` bytes
   - **Allowed MIME types**: `image/*`
7. Click **"Create bucket"**

### Step 1.6: Get Your API Keys

1. Click **"Project Settings"** (gear icon at bottom of sidebar)
2. Click **"API"** in the submenu
3. You'll see two important values:
   - **Project URL**: Looks like `https://abcdefgh.supabase.co`
   - **anon public key**: A long string starting with `eyJ...`

4. **Copy both of these** - you'll need them for Vercel

> 📝 **Tip**: Keep this browser tab open. You'll need these values in Part 4.

---

## Part 2: Local Development

Test everything locally before deploying.

### Step 2.1: Install Prerequisites

Make sure you have these installed:

- **Node.js** (version 18 or higher): [Download here](https://nodejs.org/)
- **VS Code** (recommended): [Download here](https://code.visualstudio.com/)
- **Git**: [Download here](https://git-scm.com/)

To verify installations, open a terminal and run:
```bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show 9.x.x or higher
git --version     # Should show git version 2.x.x
```

### Step 2.2: Extract and Open the Project

1. Extract the `equine-manager.zip` file to a folder (e.g., `Documents/equine-manager`)
2. Open VS Code
3. Go to **File → Open Folder** and select the extracted folder
4. You should see all the project files in the sidebar

### Step 2.3: Configure Environment Variables

1. In VS Code, find the file `.env.local` in the root folder
2. Open it and replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-actual-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key-here
```

3. Save the file (Ctrl/Cmd + S)

> ⚠️ **Common Error**: App shows blank page or "Failed to load dashboard"  
> **Solution**: Your environment variables are wrong. Double-check for typos, extra spaces, or missing characters.

### Step 2.4: Install Dependencies

1. Open the VS Code terminal: **View → Terminal** (or Ctrl + `)
2. Run:
```bash
npm install
```
3. Wait for it to complete (might take 1-2 minutes)

> ⚠️ **Common Error**: "npm is not recognized as a command"  
> **Solution**: Node.js isn't installed or not in your PATH. Reinstall Node.js and restart VS Code.

### Step 2.5: Start the Development Server

```bash
npm run dev
```

You should see:
```
▲ Next.js 16.x.x
- Local: http://localhost:3000
```

### Step 2.6: Test the Login Page

1. Open your browser to [http://localhost:3000](http://localhost:3000)
2. You should be redirected to the login page
3. You'll see the Equine Manager logo and a login form
4. **Don't try to log in yet** - you haven't created a user!

If you see the login page, your local setup is working. Press `Ctrl + C` in the terminal to stop the server.

---

## Part 3: GitHub Repository

Vercel deploys from GitHub, so you need to push your code there.

### Step 3.1: Create a GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Configure:
   - **Repository name**: `equine-manager`
   - **Description**: (optional) "Equine business management app"
   - **Visibility**: Private (recommended) or Public
   - **DO NOT** check "Add a README file" (we already have one)
4. Click **"Create repository"**

### Step 3.2: Push Your Code

After creating the repository, GitHub shows you commands. In your VS Code terminal, run:

```bash
# Initialize git (if not already)
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit"

# Add GitHub as remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/equine-manager.git

# Push to GitHub
git branch -M main
git push -u origin main
```

> ⚠️ **Common Error**: "fatal: remote origin already exists"  
> **Solution**: Run `git remote remove origin` then try again.

> ⚠️ **Common Error**: Authentication failed  
> **Solution**: GitHub now requires a Personal Access Token instead of password. Go to GitHub → Settings → Developer settings → Personal access tokens → Generate new token.

Refresh your GitHub repository page - you should see all your files there.

---

## Part 4: Vercel Deployment

### Step 4.1: Create a Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Click **"Sign Up"**
3. Choose **"Continue with GitHub"** (recommended - makes deployment easier)
4. Authorize Vercel to access your GitHub

### Step 4.2: Import Your Repository

1. From your Vercel dashboard, click **"Add New..."** → **"Project"**
2. You'll see a list of your GitHub repositories
3. Find `equine-manager` and click **"Import"**

### Step 4.3: Configure Environment Variables

Before deploying, you MUST add your Supabase credentials:

1. Expand the **"Environment Variables"** section
2. Add these two variables:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL (e.g., `https://abcdefgh.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key (the long `eyJ...` string) |

3. For each variable:
   - Type the name in the "Name" field
   - Paste the value in the "Value" field
   - Click "Add"

![Vercel environment variables](https://i.imgur.com/placeholder.png)

### Step 4.4: Deploy

1. Leave all other settings as default
2. Click **"Deploy"**
3. Wait 2-3 minutes for the build to complete
4. You'll see "Congratulations!" when it's done

### Step 4.5: Get Your Live URL

After deployment:
1. Vercel shows your live URL, like `https://equine-manager-abc123.vercel.app`
2. Click on it to visit your live site
3. You should see the login page!

> 📝 **Tip**: You can add a custom domain later in Vercel's project settings.

---

## Part 5: Create Your Admin Account

Your app is live but you can't log in yet. You need to create the first admin user manually.

### Step 5.1: Create Auth User in Supabase

1. Go back to your Supabase dashboard
2. Click **"Authentication"** in the sidebar
3. Click **"Users"** in the submenu
4. Click **"Add user"** → **"Create new user"**
5. Fill in:
   - **Email**: Your email address
   - **Password**: A password (minimum 6 characters)
   - **Auto Confirm User**: ON (toggle it on)
6. Click **"Create user"**

### Step 5.2: Copy the User's UUID

1. You'll see your new user in the list
2. The **first column** shows the user's **UUID** (looks like `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
3. Click on it to copy, or manually select and copy it

### Step 5.3: Create the User Profile

1. Go to **"SQL Editor"**
2. Click **"New query"**
3. Paste this SQL (replace the values with your actual data):

```sql
INSERT INTO user_profiles (id, email, full_name, role)
VALUES (
    'PASTE-YOUR-UUID-HERE',
    'your-email@example.com',
    'Your Full Name',
    'admin'
);
```

**Example with real values:**
```sql
INSERT INTO user_profiles (id, email, full_name, role)
VALUES (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'john@example.com',
    'John Smith',
    'admin'
);
```

4. Click **"Run"**
5. You should see "Success. No rows returned"

> ⚠️ **Common Error**: "duplicate key value violates unique constraint"  
> **Solution**: You already created a profile for this user. That's fine - you can proceed.

> ⚠️ **Common Error**: "invalid input syntax for type uuid"  
> **Solution**: You didn't paste the UUID correctly. Make sure it's inside single quotes and has the right format.

---

## Part 6: Verify Everything Works

### Step 6.1: Test Login

1. Go to your Vercel URL (e.g., `https://equine-manager-abc123.vercel.app`)
2. Enter your email and password
3. Click "Sign In"
4. You should land on the Dashboard!

### Step 6.2: Test Admin Access

1. Look at the bottom of the left sidebar
2. You should see your name and "admin" role
3. Click on your name → you should see "Manage Users" option
4. Click "Manage Users"
5. You should see the User Management page

### Step 6.3: Test Invitation Flow

1. On the User Management page, click **"Invite User"**
2. Enter a test email (can be fake for testing)
3. Click **"Send Invitation"**
4. Click the **copy icon** next to the invitation to copy the link
5. Open the link in an **Incognito/Private window**
6. You should see the registration page with the email pre-filled
7. Fill in name and password, click "Create Account"
8. You should be logged in!

### Step 6.4: Test Data Creation

Go through each section and verify you can create records:

- [ ] Create a Field (Fields → Add Field)
- [ ] Create an Owner (Owners → Add Owner)
- [ ] Create a Stable (Stables → Add Stable)
- [ ] Create Livestock (Livestock → Add Livestock)
- [ ] Create a Herd (Herds → Create Herd)

If all of these work, your deployment is complete! 🎉

---

## Common Errors & Solutions

### Authentication Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Invalid login credentials" | Wrong email/password OR no user_profiles row | Check credentials; ensure you ran the INSERT for user_profiles |
| "Email not confirmed" | Email confirmation is enabled | Go to Supabase → Authentication → Providers → Email → Turn OFF "Confirm email" |
| "User already registered" | Trying to register same email twice | Use a different email or delete the existing user |

### Database Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "relation does not exist" | Schema not run or run in wrong order | Run all 3 schema files in order: schema.sql → schema-herds.sql → schema-auth.sql |
| "function update_updated_at() does not exist" | schema-auth.sql run before schema.sql | Drop all tables, run schemas in correct order |
| "permission denied for function" | Missing GRANT statements | Make sure you ran the complete schema-auth.sql file |
| "duplicate key value" | Trying to insert duplicate data | The record already exists; this is usually fine |

### Deployment Errors

| Error | Cause | Solution |
|-------|-------|----------|
| Build fails on Vercel | Missing env variables or code error | Check Vercel build logs; ensure env variables are set |
| Blank page after deploy | Environment variables wrong | Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel |
| "Failed to load dashboard" | Can't connect to Supabase | Verify env variables; check Supabase is running |
| 404 on all pages | Build didn't complete properly | Try redeploying from Vercel dashboard |

### Invitation Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Invalid invitation" | Token expired or already used | Create a new invitation from Manage Users |
| Can't create invitation | Not logged in as admin | Check your user_profiles row has role='admin' |
| Invitation link doesn't work | Wrong domain in link | Make sure you're using the Vercel URL, not localhost |

### Browser/Cache Errors

| Symptom | Cause | Solution |
|---------|-------|----------|
| Old data showing | Browser cache | Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac) |
| Login loop (keeps redirecting to login) | Stale cookies | Clear site cookies or use Incognito window |
| Styles look broken | CSS cache | Clear browser cache completely |

---

## Quick Reference

### Your Important URLs

| What | Where to Find It |
|------|-----------------|
| Vercel Dashboard | [vercel.com/dashboard](https://vercel.com/dashboard) |
| Your Live Site | Check Vercel dashboard → your project → Domains |
| Supabase Dashboard | [supabase.com/dashboard](https://supabase.com/dashboard) |
| GitHub Repository | [github.com/YOUR_USERNAME/equine-manager](https://github.com) |

### Your Environment Variables

Keep these saved somewhere secure:

```
NEXT_PUBLIC_SUPABASE_URL=https://_________.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ_______________________
```

### SQL to Create Admin User

```sql
INSERT INTO user_profiles (id, email, full_name, role)
VALUES (
    'UUID-FROM-AUTH-USERS-TABLE',
    'your@email.com',
    'Your Name',
    'admin'
);
```

---

## Need Help?

If you're stuck:

1. **Check the error table above** - most issues are covered
2. **Check Vercel build logs** - they show exactly what went wrong
3. **Check Supabase logs** - Authentication → Logs shows auth errors
4. **Clear everything and start fresh** - sometimes the cleanest solution

---

## Updating Your App

When you make changes:

1. Make your code changes in VS Code
2. Test locally with `npm run dev`
3. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push
   ```
4. Vercel automatically detects the push and redeploys (takes 2-3 minutes)

---

**Congratulations!** Your Equine Manager is now live and ready to use. 🐴
