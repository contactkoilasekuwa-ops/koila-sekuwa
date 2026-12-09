# Koila Sekuwa Admin Panel Setup Instructions

## Step 1: Verify Supabase Project

Your Supabase URL: `https://hsjuklibmexmlnijlzpy.supabase.co`

1. Go to https://supabase.com and sign in
2. Navigate to your project: hsjuklibmexmlnijlzpy
3. Confirm you have access

## Step 2: Create Database Tables

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `supabase/schema.sql` file
4. Paste into SQL Editor
5. Click **RUN** to execute
6. Verify tables are created under **Table Editor**

Expected tables:
- categories
- menu_items
- locations
- offers
- reviews
- happy_members
- articles
- gallery_items
- contact_messages
- site_settings
- activity_logs

## Step 3: Create Storage Bucket

1. In Supabase Dashboard, go to **Storage**
2. Click **New Bucket**
3. Name: `koila-media`
4. Set as **Public bucket**
5. Click **Create Bucket**
6. Set bucket policy to allow public uploads if needed

## Step 4: Create Admin User

1. In Supabase Dashboard, go to **Authentication** → **Users**
2. Click **Add User** → **Create new user**
3. Email: `admin@koilasekuwa.com`
4. Password: `KoilaAdmin@2026` (or your choice)
5. Enable **Auto Confirm User**
6. Click **Create User**

## Step 5: Seed Initial Data

Option A: Use Admin Panel (Recommended)
1. Start dev server: `npm run dev`
2. Go to http://localhost:5173/admin/login
3. Login with admin credentials
4. The app will auto-detect empty database
5. It will populate fallback data automatically
6. Or manually trigger seed from Dashboard

Option B: Run Seed Script
```bash
# Requires SUPABASE_SECRET_KEY environment variable
set SUPABASE_SECRET_KEY=your_service_role_key
node supabase/seed.mjs
```

## Step 6: Access Admin Panel

1. Open browser: http://localhost:5173/admin/login
2. Login:
   - Email: admin@koilasekuwa.com
   - Password: KoilaAdmin@2026
3. You should see the Dashboard

## Step 7: Verify Functionality

Test these operations:
1. ✅ Dashboard loads with correct statistics
2. ✅ Create a new menu item
3. ✅ Upload an image
4. ✅ Edit the item
5. ✅ Delete the item
6. ✅ Check public website reflects changes

## Troubleshooting

### "Tables not found" error
- Run schema.sql in Supabase SQL Editor
- Check Table Editor to verify tables exist

### "Authentication failed"
- Verify admin user was created in Authentication panel
- Check email/password are correct
- Ensure user is confirmed

### "Upload failed"
- Check 'koila-media' bucket exists and is public
- Or configure Cloudinary (optional)

### "Database connection failed"
- Verify .env file has correct VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
- Check Supabase project is active

## Next Steps

Once setup is complete:
1. Test all admin modules
2. Customize homepage content
3. Add your menu items
4. Upload restaurant images
5. Configure website settings

Need help? Check browser console for errors and share them.
