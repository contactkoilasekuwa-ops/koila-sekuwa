-- Check offers in database
SELECT id, title, code, is_active, display_order 
FROM offers 
ORDER BY display_order;

-- Check homepage sections visibility
SELECT key, value 
FROM site_settings 
WHERE key = 'home_sections';

-- If no home_sections record exists, we need to initialize it
