# Debug Steps to Fix Offers Not Showing

## Step 1: Check Browser Console

1. Open http://localhost:5173/ in your browser
2. Press **F12** to open Developer Tools
3. Go to **Console** tab
4. Refresh the page (Ctrl + R)
5. Look for these debug messages:
   - `📊 SITESTORE: Loading offers from database`
   - `🔥 OFFERS DEBUG:`

## Step 2: Check What the Console Shows

### **If you see offers data in console:**
```
📊 SITESTORE: Loading offers from database [{...}, {...}]
🔥 OFFERS DEBUG: {totalOffers: 2, activeOffers: 2, offers: Array(2)}
```
✅ **Data is loading!** The issue is with rendering.

### **If you see empty arrays:**
```
📊 SITESTORE: Loading offers from database []
🔥 OFFERS DEBUG: {totalOffers: 0, activeOffers: 0, offers: []}
```
❌ **Data is NOT loading from database!**

## Step 3: Run SQL Query

Go to Supabase SQL Editor and run:
```sql
SELECT * FROM offers ORDER BY display_order;
```

**Check the result:**
- If you see your 2 offers → Database has the data ✅
- If empty → Data was not saved properly ❌

## Step 4: Verify Homepage Sections

Run this SQL:
```sql
SELECT value FROM site_settings WHERE key = 'home_sections';
```

Look for the "offers" section:
```json
{"id": "offers", "label": "Offers Strip", "visible": true, "order": 2}
```

Make sure `visible: true`

## Step 5: Take Screenshots

Please send me screenshots of:
1. Browser console showing the debug logs
2. Supabase query result for offers table
3. Admin panel offers page showing your 2 offers

This will help me identify the exact issue!
