# Koila Sekuwa Admin Panel - Comprehensive Testing Checklist

## Pre-Testing Requirements

- [ ] Database tables created (schema.sql executed)
- [ ] Admin user created in Supabase Auth
- [ ] Storage bucket 'koila-media' created
- [ ] Dev server running (`npm run dev`)
- [ ] Browser developer tools open (F12)

---

## Module-by-Module Testing

### 1. Authentication & Login

**Test: Login Flow**
- [ ] Navigate to http://localhost:5173/admin/login
- [ ] Enter correct credentials
- [ ] Click Login
- [ ] ✅ PASS: Redirects to Dashboard
- [ ] ✅ PASS: User session persists on refresh
- [ ] ❌ FAIL: Error message or redirect loop

**Test: Protected Routes**
- [ ] Try accessing /admin without login
- [ ] ✅ PASS: Redirects to login page
- [ ] ❌ FAIL: Access granted without auth

**Test: Logout**
- [ ] Click Logout button
- [ ] ✅ PASS: Redirects to login
- [ ] ✅ PASS: Cannot access admin routes after logout
- [ ] ❌ FAIL: Session still active

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 2. Dashboard

**Test: Statistics Display**
- [ ] Dashboard loads successfully
- [ ] Check displayed counts:
  - [ ] Total Menu Items
  - [ ] Total Categories
  - [ ] Total Locations
  - [ ] Customer Reviews
  - [ ] Happy Members
  - [ ] Total Articles
  - [ ] Unread Messages
- [ ] ✅ PASS: Counts match database
- [ ] ❌ FAIL: Hardcoded numbers or incorrect counts

**Test: Recent Activity**
- [ ] Activity log section displays
- [ ] ✅ PASS: Shows recent admin actions
- [ ] ❌ FAIL: Empty or errors

**Test: Quick Actions**
- [ ] All quick action buttons present
- [ ] Click each button
- [ ] ✅ PASS: Navigates to correct page
- [ ] ❌ FAIL: 404 or wrong page

**Test: Refresh Button**
- [ ] Click Refresh button
- [ ] ✅ PASS: Stats update correctly
- [ ] ❌ FAIL: No change or error

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 3. Menu Items

**Test: READ - View Menu Items**
- [ ] Navigate to Menu Items page
- [ ] ✅ PASS: List displays (empty or with data)
- [ ] ❌ FAIL: Error loading

**Test: CREATE - Add New Item**
- [ ] Click "Add Menu Item"
- [ ] Modal opens
- [ ] Fill required fields:
  - [ ] Name: "Test Chicken Sekuwa"
  - [ ] Category: "Sekuwa"
  - [ ] Price: 450
  - [ ] Description: "Grilled chicken"
  - [ ] Check: Available
- [ ] Click "Save Item"
- [ ] ✅ PASS: Success toast appears
- [ ] ✅ PASS: Item appears in list
- [ ] ✅ PASS: Refresh page - item still there
- [ ] ❌ FAIL: Error or item disappears

**Test: READ - Search & Filter**
- [ ] Enter search term
- [ ] ✅ PASS: Filters results correctly
- [ ] Select category filter
- [ ] ✅ PASS: Shows only that category
- [ ] ❌ FAIL: Filter doesn't work

**Test: UPDATE - Edit Item**
- [ ] Click edit icon on test item
- [ ] Change name to "Updated Sekuwa"
- [ ] Change price to 500
- [ ] Click "Save Item"
- [ ] ✅ PASS: Success toast
- [ ] ✅ PASS: Changes reflected in list
- [ ] ✅ PASS: Refresh - changes persist
- [ ] ❌ FAIL: Changes lost or error

**Test: UPDATE - Toggle Availability**
- [ ] Click eye icon
- [ ] ✅ PASS: Status changes to "Unavailable"
- [ ] ✅ PASS: Public menu hides item
- [ ] Click eye icon again
- [ ] ✅ PASS: Status back to "Available"
- [ ] ❌ FAIL: Status doesn't change

**Test: UPDATE - Image Upload**
- [ ] Edit test item
- [ ] Click "Upload Image"
- [ ] Select image file (< 10MB, JPG/PNG)
- [ ] ✅ PASS: Upload progress shown
- [ ] ✅ PASS: Image URL populated
- [ ] ✅ PASS: Preview displays
- [ ] Click "Save Item"
- [ ] ✅ PASS: Image persists
- [ ] Open image URL in new tab
- [ ] ✅ PASS: Image accessible
- [ ] ❌ FAIL: Upload fails or image lost

**Test: DELETE - Remove Item**
- [ ] Click delete icon
- [ ] Confirm modal appears
- [ ] Click "Cancel"
- [ ] ✅ PASS: Item not deleted
- [ ] Click delete again
- [ ] Click "Delete"
- [ ] ✅ PASS: Item removed from list
- [ ] ✅ PASS: Item not in public menu
- [ ] ✅ PASS: Refresh - deletion persists
- [ ] ❌ FAIL: Deletion fails or item reappears

**Test: DATABASE - Verify in Supabase**
- [ ] Open Supabase Table Editor
- [ ] Check menu_items table
- [ ] ✅ PASS: Operations reflected in database
- [ ] ❌ FAIL: Database not updated

**Test: WEBSITE - Public Menu Sync**
- [ ] Open http://localhost:5173/menu
- [ ] ✅ PASS: Added items appear
- [ ] ✅ PASS: Edited items show changes
- [ ] ✅ PASS: Deleted items don't appear
- [ ] ✅ PASS: Unavailable items hidden
- [ ] ❌ FAIL: Website not synced

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 4. Categories

**Test: CREATE - Add Category**
- [ ] Click "Add Category"
- [ ] Enter:
  - [ ] Name: "Test Category"
  - [ ] Upload image
  - [ ] Display order: 10
  - [ ] Check: Visible
- [ ] Click "Save"
- [ ] ✅ PASS: Category added
- [ ] ❌ FAIL: Error

**Test: UPDATE - Edit Category**
- [ ] Edit test category
- [ ] Change name
- [ ] ✅ PASS: Saves correctly
- [ ] ❌ FAIL: Error

**Test: UPDATE - Reorder Categories**
- [ ] Use up/down arrows
- [ ] ✅ PASS: Order changes
- [ ] ✅ PASS: Public menu filters update
- [ ] ❌ FAIL: Order doesn't save

**Test: DELETE - Remove Category**
- [ ] Delete test category
- [ ] ✅ PASS: Category removed
- [ ] ✅ PASS: Associated items handled safely
- [ ] ❌ FAIL: Error or orphaned items

**Test: WEBSITE - Public Integration**
- [ ] Check public /menu page
- [ ] ✅ PASS: Category filters match admin
- [ ] ❌ FAIL: Mismatch

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 5. Homepage Management

**Test: Section Visibility**
- [ ] Toggle section visibility
- [ ] Click "Save Changes"
- [ ] ✅ PASS: Section disappears from homepage
- [ ] Toggle back on
- [ ] ✅ PASS: Section reappears
- [ ] ❌ FAIL: No effect

**Test: Section Reordering**
- [ ] Move section up/down
- [ ] Save changes
- [ ] ✅ PASS: Homepage section order updates
- [ ] ❌ FAIL: Order doesn't change

**Test: Hero Banner Management**
- [ ] Click "Add Banner"
- [ ] Fill all fields
- [ ] Upload desktop image
- [ ] Upload mobile image
- [ ] Save changes
- [ ] ✅ PASS: New banner in hero slider
- [ ] ❌ FAIL: Banner not added

**Test: Edit Hero Banner**
- [ ] Edit existing banner
- [ ] Change text fields
- [ ] Replace images
- [ ] Save
- [ ] ✅ PASS: Homepage reflects changes
- [ ] ❌ FAIL: Changes not saved

**Test: Banner Active/Inactive**
- [ ] Uncheck "Active"
- [ ] Save
- [ ] ✅ PASS: Banner hidden from homepage
- [ ] ❌ FAIL: Still visible

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 6. Popular Items

**Test: SELECT - Choose Popular Items**
- [ ] Check "is_popular" for menu items
- [ ] Set popular_order
- [ ] Save
- [ ] ✅ PASS: Items appear in Popular section
- [ ] ❌ FAIL: Not displayed

**Test: REORDER - Change Display Order**
- [ ] Change popular_order values
- [ ] Save
- [ ] ✅ PASS: Homepage Popular section reorders
- [ ] ❌ FAIL: Order unchanged

**Test: SYNC - Menu Integration**
- [ ] Edit price in Menu Items
- [ ] ✅ PASS: Popular Items shows new price
- [ ] ❌ FAIL: Price mismatch

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 7. About Us

**Test: UPDATE - Edit Content**
- [ ] Change headings
- [ ] Edit descriptions
- [ ] Upload images
- [ ] Save
- [ ] ✅ PASS: /about page updated
- [ ] ❌ FAIL: Changes not reflected

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 8. Locations

**Test: CREATE - Add Location**
- [ ] Add new branch
- [ ] Fill all details
- [ ] Upload image
- [ ] Enter map link
- [ ] Save
- [ ] ✅ PASS: Location added
- [ ] ❌ FAIL: Error

**Test: UPDATE - Edit Location**
- [ ] Edit location details
- [ ] Save
- [ ] ✅ PASS: /outlets page shows changes
- [ ] ❌ FAIL: Not updated

**Test: DELETE - Remove Location**
- [ ] Delete test location
- [ ] ✅ PASS: Removed from outlets page
- [ ] ❌ FAIL: Still appears

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 9. Reviews

**Test: CREATE - Add Review**
- [ ] Add customer review
- [ ] Set rating
- [ ] Upload photo
- [ ] Set status: Approved
- [ ] Show on homepage: Yes
- [ ] Save
- [ ] ✅ PASS: Review appears
- [ ] ❌ FAIL: Not saved

**Test: APPROVE/REJECT - Status Management**
- [ ] Change status to Pending
- [ ] ✅ PASS: Hidden from public
- [ ] Change to Approved
- [ ] ✅ PASS: Visible on homepage
- [ ] ❌ FAIL: Status doesn't work

**Test: DELETE - Remove Review**
- [ ] Delete review
- [ ] ✅ PASS: Removed everywhere
- [ ] ❌ FAIL: Still visible

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 10. Happy Members

**Test: CREATE - Upload Photos**
- [ ] Upload customer photo
- [ ] Add name/caption
- [ ] Set visible
- [ ] Save
- [ ] ✅ PASS: Photo in gallery
- [ ] ❌ FAIL: Not displayed

**Test: MULTI-UPLOAD**
- [ ] Use "Upload Multiple"
- [ ] Select 3+ images
- [ ] ✅ PASS: All uploaded
- [ ] ❌ FAIL: Some missing

**Test: DELETE - Remove Photo**
- [ ] Delete test photo
- [ ] ✅ PASS: Removed from /happy-members
- [ ] ❌ FAIL: Still visible

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 11. Articles & Blog

**Test: CREATE - Write Article**
- [ ] Click "Add Article"
- [ ] Enter title, slug, excerpt
- [ ] Use rich text editor for content
- [ ] Upload cover image
- [ ] Set status: Published
- [ ] Featured: Yes
- [ ] Save
- [ ] ✅ PASS: Article appears on /blog
- [ ] ❌ FAIL: Not saved

**Test: RICH TEXT EDITOR**
- [ ] Bold, italic, underline
- [ ] Headers (H2, H3)
- [ ] Lists
- [ ] Links
- [ ] ✅ PASS: Formatting works
- [ ] ❌ FAIL: Editor broken

**Test: DRAFT/PUBLISH**
- [ ] Set status: Draft
- [ ] ✅ PASS: Hidden from public
- [ ] Set status: Published
- [ ] ✅ PASS: Visible on blog
- [ ] ❌ FAIL: Status doesn't work

**Test: ARTICLE DETAIL PAGE**
- [ ] Click article on /blog
- [ ] ✅ PASS: /blog/:slug loads content
- [ ] ❌ FAIL: 404 or wrong content

**Test: DELETE - Remove Article**
- [ ] Delete test article
- [ ] ✅ PASS: Removed from blog
- [ ] ❌ FAIL: Still appears

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 12. Gallery

**Test: BATCH UPLOAD**
- [ ] Upload 5+ images
- [ ] Add titles/categories
- [ ] Save
- [ ] ✅ PASS: All in /gallery
- [ ] ❌ FAIL: Some missing

**Test: VISIBILITY TOGGLE**
- [ ] Toggle image visibility
- [ ] ✅ PASS: Hidden from gallery
- [ ] ❌ FAIL: Still visible

**Test: DELETE - Remove Images**
- [ ] Delete test images
- [ ] ✅ PASS: Removed from gallery
- [ ] ❌ FAIL: Still appear

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 13. Offers

**Test: CREATE - Add Offer**
- [ ] Add promotional offer
- [ ] Set discount code
- [ ] Set dates
- [ ] Upload banner
- [ ] Active: Yes
- [ ] Save
- [ ] ✅ PASS: Offer on homepage
- [ ] ❌ FAIL: Not displayed

**Test: EXPIRY - Date Management**
- [ ] Set end_date in past
- [ ] ✅ PASS: Offer auto-hidden
- [ ] ❌ FAIL: Still shows

**Test: DELETE - Remove Offer**
- [ ] Delete test offer
- [ ] ✅ PASS: Removed from homepage
- [ ] ❌ FAIL: Still visible

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 14. Messages

**Test: READ - View Messages**
- [ ] Open Messages page
- [ ] ✅ PASS: Inbox loads
- [ ] ❌ FAIL: Error

**Test: PUBLIC FORM - Submit Message**
- [ ] Go to /contact
- [ ] Fill contact form
- [ ] Submit
- [ ] ✅ PASS: Message in admin inbox
- [ ] ❌ FAIL: Not received

**Test: STATUS - Mark Read/Resolved**
- [ ] Change message status
- [ ] ✅ PASS: Status updates
- [ ] ✅ PASS: Unread count decreases
- [ ] ❌ FAIL: Status doesn't save

**Test: DELETE - Remove Message**
- [ ] Delete message
- [ ] ✅ PASS: Removed from inbox
- [ ] ❌ FAIL: Still appears

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

### 15. Website Settings

**Test: UPDATE - Site Information**
- [ ] Change site name
- [ ] Update contact info
- [ ] Save
- [ ] ✅ PASS: Footer shows new info
- [ ] ❌ FAIL: Not updated

**Test: UPDATE - SEO Settings**
- [ ] Change SEO title
- [ ] Update description
- [ ] Save
- [ ] ✅ PASS: Page title changes
- [ ] ❌ FAIL: No effect

**Test: UPDATE - Navigation**
- [ ] Edit nav menu items
- [ ] Save
- [ ] ✅ PASS: Header nav updates
- [ ] ❌ FAIL: Nav unchanged

**Status: ⬜ NOT STARTED | 🟡 IN PROGRESS | ✅ PASS | ❌ FAIL**

---

## Cross-Module Testing

### Test: Data Persistence
- [ ] Make changes in multiple modules
- [ ] Close browser completely
- [ ] Reopen and login
- [ ] ✅ PASS: All changes persisted
- [ ] ❌ FAIL: Some data lost

### Test: Concurrent Editing
- [ ] Open admin in 2 browser tabs
- [ ] Edit same item in both
- [ ] Save in tab 1
- [ ] Save in tab 2
- [ ] ✅ PASS: Last save wins (expected)
- [ ] ❌ FAIL: Data corruption

### Test: Network Interruption
- [ ] Start editing item
- [ ] Disconnect internet
- [ ] Try to save
- [ ] ✅ PASS: Clear error message
- [ ] Reconnect internet
- [ ] Save again
- [ ] ✅ PASS: Saves successfully
- [ ] ❌ FAIL: Silent failure or crash

---

## Browser Console Testing

### Test: JavaScript Errors
- [ ] Open Console (F12)
- [ ] Navigate through all admin pages
- [ ] ✅ PASS: No errors
- [ ] ❌ FAIL: Errors present

### Test: Network Requests
- [ ] Open Network tab (F12)
- [ ] Perform CRUD operations
- [ ] Check API calls:
  - [ ] ✅ PASS: Correct HTTP methods (GET/POST/PUT/DELETE)
  - [ ] ✅ PASS: 200/201 responses
  - [ ] ❌ FAIL: 400/500 errors

### Test: Failed Requests
- [ ] Check for failed API calls
- [ ] ✅ PASS: User sees error message
- [ ] ❌ FAIL: Silent failure

---

## Production Build Testing

### Test: TypeScript Compilation
```bash
npm run build
```
- [ ] ✅ PASS: Build completes
- [ ] ❌ FAIL: TypeScript errors

### Test: Build Output
- [ ] Check `dist/` folder
- [ ] ✅ PASS: Files generated
- [ ] ❌ FAIL: Missing files

### Test: Preview Build
```bash
npm run preview
```
- [ ] ✅ PASS: Production build runs
- [ ] ✅ PASS: All functionality works
- [ ] ❌ FAIL: Errors in production mode

---

## Final Verification

### Test: End-to-End Workflow
1. [ ] Login as admin
2. [ ] Add menu category
3. [ ] Add menu item with image
4. [ ] Mark item as popular
5. [ ] Publish blog article
6. [ ] Upload gallery images
7. [ ] Save all changes
8. [ ] Open public website in incognito
9. [ ] ✅ PASS: All changes visible
10. [ ] ❌ FAIL: Some changes missing

### Test: Mobile Responsiveness
- [ ] Test admin on mobile viewport
- [ ] ✅ PASS: Usable on mobile
- [ ] ❌ FAIL: Broken layout

---

## Final Score

**Modules Tested**: ____ / 15  
**Tests Passed**: ____ / ____  
**Tests Failed**: ____ / ____  
**Critical Issues**: ____  
**Minor Issues**: ____  

**Overall Status**: ⬜ NOT READY | 🟡 NEEDS FIXES | ✅ PRODUCTION READY

---

## Issues Log

| Issue # | Module | Severity | Description | Status |
|---------|--------|----------|-------------|--------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

---

## Notes

(Add any observations, recommendations, or additional findings)

