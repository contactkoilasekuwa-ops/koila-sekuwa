-- Check if offers exist and are active
SELECT * FROM offers ORDER BY display_order;

-- Check site_settings
SELECT * FROM site_settings WHERE key = 'home_sections';
