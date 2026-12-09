-- FINAL CHECK AND FIX FOR OFFERS

-- Step 1: Show what's currently in the offers table
SELECT 'CURRENT OFFERS IN DATABASE:' as check_point;
SELECT id, title, code, is_active, display_order FROM offers ORDER BY display_order;

-- Step 2: Count offers
SELECT 'TOTAL OFFERS COUNT:' as check_point, COUNT(*) as count FROM offers;
SELECT 'ACTIVE OFFERS COUNT:' as check_point, COUNT(*) as count FROM offers WHERE is_active = true;

-- Step 3: If you created offers in admin but they're not showing, they should be here
-- If this returns 0 rows, the offers were NOT saved to database

-- Step 4: Check homepage sections visibility
SELECT 'HOMEPAGE SECTIONS CONFIG:' as check_point;
SELECT value FROM site_settings WHERE key = 'home_sections';
