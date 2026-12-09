-- IMMEDIATE FIX: Check and fix offers display

-- Step 1: Check if offers exist
SELECT 'Current offers in database:' as info;
SELECT id, title, code, is_active FROM offers;

-- Step 2: Ensure home_sections has offers visible
INSERT INTO site_settings (key, value)
VALUES ('home_sections', '[
  {"id": "hero", "label": "Hero Banner", "visible": true, "order": 1},
  {"id": "offers", "label": "Offers Strip", "visible": true, "order": 2},
  {"id": "popular", "label": "Popular Items", "visible": true, "order": 3},
  {"id": "about", "label": "About Us Story", "visible": true, "order": 4},
  {"id": "bestsellers", "label": "Our Most Loved Dishes", "visible": true, "order": 5},
  {"id": "location", "label": "Our Location", "visible": true, "order": 6},
  {"id": "blog", "label": "Blog Preview", "visible": true, "order": 7},
  {"id": "testimonials", "label": "Customer Reviews", "visible": true, "order": 8},
  {"id": "gallery", "label": "Moments by the Fire (Gallery)", "visible": true, "order": 9}
]'::jsonb)
ON CONFLICT (key)
DO UPDATE SET value = EXCLUDED.value;

-- Step 3: If no offers exist, create sample ones
INSERT INTO offers (title, subtitle, code, tone, discount_text, is_active, display_order)
SELECT 'Get 20% OFF', 'On orders above Rs 1000', 'KOILA20', 'red', '20% OFF', true, 1
WHERE NOT EXISTS (SELECT 1 FROM offers LIMIT 1);

INSERT INTO offers (title, subtitle, code, tone, discount_text, is_active, display_order)  
SELECT 'Birthday Special', 'Celebrate with us - 10% discount', 'BIRTHDAY10', 'gold', '10% OFF', true, 2
WHERE (SELECT COUNT(*) FROM offers) < 2;

-- Step 4: Verify everything
SELECT 'Final check - Offers:' as info;
SELECT id, title, code, is_active FROM offers;

SELECT 'Final check - Homepage sections:' as info;
SELECT value->>1 as offers_section FROM site_settings WHERE key = 'home_sections';
