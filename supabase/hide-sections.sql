-- Hide "Offers Strip" and "Moments by the Fire (Gallery)" sections
-- Run this in Supabase SQL Editor

UPDATE site_settings
SET value = jsonb_set(
  value,
  '{1,visible}',
  'false'
)
WHERE key = 'home_sections';

UPDATE site_settings
SET value = jsonb_set(
  value,
  '{8,visible}',
  'false'
)
WHERE key = 'home_sections';

-- Verify the changes
SELECT value FROM site_settings WHERE key = 'home_sections';
