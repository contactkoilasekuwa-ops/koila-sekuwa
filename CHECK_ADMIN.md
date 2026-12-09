# Admin Panel - Quick Status Check

## ✅ Completed Setup Steps

1. **Database Tables** - Already exist (confirmed by user)
2. **Dev Server** - Running at http://localhost:5173/
3. **Environment Variables** - Configured in .env file

---

## 🔍 Next Steps: Verify Admin User

### Option 1: Try Logging In

**Go to**: http://localhost:5173/admin/login

**Try these credentials**:
- Email: `admin@koilasekuwa.com`
- Password: `KoilaAdmin@2026`

**Results**:
- ✅ **If login works** → Admin user exists! Proceed to testing modules
- ❌ **If "Invalid login credentials"** → Need to create admin user (see Option 2)

---

### Option 2: Create Admin User (if login failed)

**Go to Supabase Dashboard**:
1. Open: https://hsjuklibmexmlnijlzpy.supabase.co
2. Go to: **Authentication** → **Users**
3. Click: **Add User** (manual)
4. Enter:
   - Email: `admin@koilasekuwa.com`
   - Password: `KoilaAdmin@2026`
   - Auto Confirm User: **YES** ✅
5. Click: **Create User**
6. Try logging in again at http://localhost:5173/admin/login

---

## 🧪 Testing Plan (After Successful Login)

### Phase 1: Core Functionality (15 minutes)
1. **Dashboard** - Check statistics load
2. **Menu Items** - Try adding/editing/deleting
3. **Categories** - Verify existing category appears
4. **Image Upload** - Test with any menu item

### Phase 2: Content Management (20 minutes)
5. **Homepage Management** - Toggle sections
6. **Blog Articles** - Create test article
7. **Gallery** - Upload test images
8. **Locations** - Verify existing locations

### Phase 3: Customer Features (10 minutes)
9. **Reviews** - Add test review
10. **Contact Messages** - Submit form from public site
11. **Offers** - Create test offer
12. **Settings** - Update site info

### Phase 4: Verification (10 minutes)
13. **Public Website** - Check all pages show admin changes
14. **Browser Console** - Check for errors (F12)
15. **Database** - Verify data in Supabase table editor

---

## 🐛 Common Issues & Solutions

### "Invalid login credentials"
→ Create admin user in Supabase (see Option 2 above)

### "Upload failed: Bucket not found"
→ Create storage bucket:
1. Supabase → **Storage** → **New Bucket**
2. Name: `koila-media`
3. Public: **YES**

### "Cannot read properties of undefined"
→ Check browser console (F12) for specific error
→ Check Supabase project is active

### Website not updating after admin changes
→ Hard refresh public site (Ctrl + Shift + R)
→ Clear browser cache

---

## 📊 Expected Behavior

### After Admin Changes:
- Menu items added/edited → Appear on /menu page
- Blog articles published → Show on /blog page
- Gallery images uploaded → Display on /gallery page
- Homepage sections toggled → Show/hide on homepage
- Reviews added → Appear in reviews section
- Locations added → Show on /outlets page

### Real-time Sync:
- All admin changes save to Supabase database
- Public website reads from same database
- Changes appear immediately (may need page refresh)

---

## 🎯 Success Criteria

**Admin panel is working if**:
- ✅ Login successful
- ✅ Dashboard shows statistics
- ✅ Can add/edit/delete menu items
- ✅ Image uploads work
- ✅ Public website reflects admin changes
- ✅ No console errors
- ✅ Data persists after page refresh

---

## 📝 Testing Checklist

Use the comprehensive **TESTING_CHECKLIST.md** for full module-by-module testing.

---

## 🚀 Ready to Test!

**Start here**: http://localhost:5173/admin/login

**Test credentials**:
- Email: admin@koilasekuwa.com
- Password: KoilaAdmin@2026

If you encounter any issues, check the troubleshooting section above or refer to the detailed documentation in:
- README_ADMIN.md
- QUICKSTART.md
- TESTING_CHECKLIST.md
