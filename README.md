# Equine Manager

A professional livestock management application for equine businesses. Track animals, owners, locations, health records, feeding, breeding, and billing.

## Features

### Core Features
- **User Authentication**: Secure login with invite-only registration
- **Livestock Management**: Track horses, ponies, and other equines with detailed profiles
- **Herd Management**: Group animals into herds and move entire herds between fields with one action
- **Location Tracking**: Manage fields and stables with automatic location history
- **Field Combinations**: Link fields together when gates are open between them
- **Owner Management**: Keep track of owners, their animals, and payment terms
- **Multi-Yard Support**: Manage multiple yard locations from one account

### Health & Welfare
- **Vaccination Tracking**: Record vaccinations with automatic due date reminders
- **Vet Visit Log**: Record vet visits with diagnosis, treatment, medications, and costs
- **Farrier Records**: Track shoeing/trimming schedule with automatic reminders
- **Worming Schedule**: Rotation tracking with faecal egg count monitoring
- **Health Incident Log**: Track injuries, illnesses, and health issues with photos

### Operations
- **Calendar View**: Visual calendar showing vaccinations, vet visits, farrier, worming, and foaling dates
- **Feeding Charts**: Per-horse feed requirements visible in one grid
- **Breeding Records**: Covering dates, sire/dam info, pregnancy tracking
- **Foaling Records**: Complete foaling history with health checkpoints

### Business
- **Flexible Pricing**: Client-specific daily/weekly rates for field and stable livery
- **Invoicing**: Create invoices with manual line items for livery and additional charges
- **Document Storage**: Upload passport copies, photos, and vet reports
- **Field Management**: Track field scores (grass quality) and grazing history

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Deployment**: Vercel (recommended)

## Setup Instructions

### Quick Setup Checklist

Before running the app, complete these steps in order:

- [ ] Create Supabase project
- [ ] Run all 4 SQL schema files (schema.sql, schema-herds.sql, schema-auth.sql, schema-extended.sql)
- [ ] **Disable "Confirm email"** in Auth settings (critical!)
- [ ] Create first user in Auth dashboard
- [ ] Insert user_profiles row for that user
- [ ] Configure .env.local
- [ ] npm install && npm run dev

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be provisioned

### 2. Set Up the Database

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/schema.sql` and run it
3. Then copy the contents of `supabase/schema-herds.sql` and run it
4. Then copy the contents of `supabase/schema-auth.sql` and run it
5. Finally copy the contents of `supabase/schema-extended.sql` and run it
6. This creates all tables, views, functions, and triggers

### 3. Configure Authentication (CRITICAL!)

1. Go to **Authentication > Providers** in Supabase
2. Ensure **Email** provider is enabled
3. **⚠️ CRITICAL**: Click on Email provider settings and **DISABLE "Confirm email"**
   - If you skip this step, users will be stuck after registration
   - They won't receive a confirmation email (we don't send one in this flow)
   - They can't log in until email is confirmed

### 4. Set Up Storage

1. Go to **Storage** in your Supabase dashboard
2. Create a new bucket called `documents`
3. Set the bucket to **Private** (not public)
4. Set file size limit to 10MB
5. Add allowed MIME types: `image/*`, `application/pdf`

### 5. Get Your API Keys

1. Go to **Settings > API** in your Supabase dashboard
2. Copy the **Project URL** and **anon/public key**

### 6. Configure Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### 7. Install Dependencies and Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) - you'll be redirected to the login page.

### 8. Create Your First Admin User

Since the system is invite-only, you need to manually create the first admin user:

1. Go to **Authentication > Users** in your Supabase dashboard
2. Click **Add user** > **Create new user**
3. Enter your email and a password (min 6 characters)
4. Click **Create user**
5. Copy the user's **UUID** from the table (it looks like `a1b2c3d4-e5f6-...`)
6. Go to **SQL Editor** and run:
   ```sql
   INSERT INTO user_profiles (id, email, full_name, role)
   VALUES (
       'PASTE-YOUR-USER-UUID-HERE',
       'your@email.com',
       'Your Name',
       'admin'
   );
   ```
5. Now you can log in at `/login` with your email and password
6. As an admin, you can invite other users from **Settings > Manage Users**

## Deployment to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

## Usage Guide

### Authentication & User Management

The app uses invite-only authentication. New users cannot sign up on their own - they must be invited by an admin.

**Inviting Users (Admin only):**
1. Go to **Settings > Manage Users** (visible to admins only)
2. Click **Invite User**
3. Enter their email address and select their role (Staff or Admin)
4. Click **Send Invitation** - this generates a unique registration link
5. Copy the link and send it to the user
6. They have 7 days to complete registration

**Roles:**
- **Admin**: Full access plus ability to manage users and send invitations
- **Staff**: Full access to all livestock, fields, owners, invoicing features

**Registration (Invited users):**
1. Click the invitation link (e.g., `/register/abc123...`)
2. Enter your name and create a password
3. You can now log in at `/login`

### Adding Your First Data

1. **Add Fields**: Go to Fields > Add Field. Enter name, size, and grass quality score (1-10)
2. **Add Stables**: Go to Stables > Add Stable
3. **Add Owners**: Go to Owners > Add Owner with their contact and payment terms
4. **Add Livestock**: Go to Livestock > Add Animal. Assign an owner, location, and set client-specific rates

### Managing Locations

When you change an animal's location (field/stable), the system automatically:
- Records the departure date from the previous location
- Creates a new location history entry
- Tracks the rate at the time of the move

### Vaccinations

1. Go to an animal's detail page
2. Click the Vaccinations tab
3. Click "Add Vaccination"
4. Select the type - the next due date is auto-calculated based on standard intervals

The Vaccinations page shows all upcoming and overdue vaccinations.

### Creating Invoices

1. Go to Invoices > Create Invoice
2. Select an owner and billing period
3. Add line items manually:
   - Location/Livery charges (calculated from location history)
   - Additional charges (farrier, medication, etc.)
4. Review and mark as sent when ready

### Managing Herds

Herds let you group animals that graze together and move them as a unit.

1. Go to Herds > Create Herd
2. Name your herd (e.g., "Main Herd", "Mares & Foals")
3. Add animals to the herd
4. Use "Move Herd" to relocate all animals in the herd to a new field at once

Animals can only be in one herd at a time. When you assign an animal to a new herd, it's automatically removed from any previous herd.

### Linking Fields (Combined Fields)

When you open gates between adjacent fields, link them so they act as one grazing area.

1. Go to Linked Fields > Link Fields
2. Select 2+ fields to combine
3. Name the combination (e.g., "North Grazing Area")
4. Toggle "Gates Open/Closed" to activate or deactivate the combination

Combined fields show:
- Total combined acreage
- Combined capacity
- All animals currently in any of the linked fields

When moving a herd to a combined field area, the system tracks them as being in that combined area.

### Field Scores

Field scores (1-10) indicate grass quality:
- **8-10**: Excellent grazing
- **5-7**: Good grazing
- **1-4**: Poor/resting

Update scores regularly to track field condition.

## Project Structure

```
src/
├── app/                    # Next.js pages
│   ├── (auth)/            # Auth pages (login, register)
│   │   ├── login/
│   │   └── register/[token]/
│   ├── livestock/         
│   ├── herds/             
│   ├── fields/            
│   ├── field-combinations/
│   ├── stables/           
│   ├── owners/            
│   ├── invoices/          
│   ├── vaccinations/
│   └── settings/users/    # Admin: user management
├── components/            # React components
│   ├── ui/               # Shared UI components
│   ├── layout/           # AppLayout with nav
│   ├── livestock/        
│   ├── fields/           
│   ├── stables/          
│   └── owners/           
├── lib/                  # Utilities
│   ├── api.ts           # Supabase API functions
│   ├── supabase.ts      # Client-side Supabase
│   ├── supabase-server.ts # Server-side Supabase
│   ├── types.ts         # TypeScript types
│   └── utils.ts         # Helper functions
└── middleware.ts        # Auth route protection
```

## Troubleshooting

### "Invalid login credentials" after signing in
- Make sure you created a user_profiles row for your user (step 8 in setup)
- Check that you're using the correct email and password

### "Email not confirmed" error
- You forgot to disable email confirmation in Supabase
- Go to Authentication > Providers > Email and disable "Confirm email"
- You may need to delete the user and create them again

### Can't see "Manage Users" option
- Only users with role='admin' can see this option
- Check your user_profiles row has `role = 'admin'`

### Registration link shows "Invalid Invitation"
- The invitation may have expired (7 days)
- The invitation may have already been used
- Create a new invitation from Manage Users

### Blank page or hydration errors
- Make sure your .env.local has the correct Supabase credentials
- Try clearing your browser cache and cookies
- Check the browser console for errors

### "permission denied for table" errors
- Make sure you ran schema-auth.sql which includes the GRANT statements
- Check that RLS policies were created correctly

## Future Enhancements

These features were discussed but deferred for later:

- [ ] Email notifications for vaccination due dates
- [ ] Automatic invoice generation based on location history
- [ ] Owner portal for viewing invoices and animal details
- [ ] Stripe payment integration
- [ ] Password reset functionality

## Support

For issues or feature requests, please create a GitHub issue.
