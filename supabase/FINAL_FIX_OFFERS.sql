-- FINAL FIX: Ensure all your offers are active
-- This will make the offers appear and stay visible

-- Step 1: Check current state
SELECT 'BEFORE FIX:' as status, id, title, code, is_active FROM offers;

-- Step 2: Set ALL offers to active
UPDATE offers SET is_active = true;

-- Step 3: Verify fix worked
SELECT 'AFTER FIX:' as status, id, title, code, is_active FROM offers;

-- Step 4: If you still have no offers, insert sample ones
INSERT INTO offers (title, subtitle, code, tone, discount_text, is_active, display_order)
SELECT '20% OFF Weekend Special', 'On orders above Rs 1000', 'KOILA20', 'red', '20% OFF', true, 1
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE code = 'KOILA20');

INSERT INTO offers (title, subtitle, code, tone, discount_text, is_active, display_order)
SELECT 'Birthday Special', 'Celebrate with 10% discount', 'BIRTHDAY10', 'gold', '10% OFF', true, 2
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE code = 'BIRTHDAY10');

-- Final verification
SELECT 'FINAL CHECK:' as status, COUNT(*) as total_offers FROM offers;
SELECT 'ACTIVE OFFERS:' as status, COUNT(*) as active_offers FROM offers WHERE is_active = true;
SELECT * FROM offers ORDER BY display_order;
