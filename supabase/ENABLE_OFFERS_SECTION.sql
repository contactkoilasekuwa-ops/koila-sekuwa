-- FINAL FIX: Enable Offers Section Visibility
-- This will make the Offers section appear on homepage

-- Update the home_sections in site_settings to set offers visible = true
UPDATE site_settings
SET value = jsonb_set(
  value,
  '{1,visible}',  -- Index 1 is the offers section (0-indexed array)
  'true'::jsonb
)
WHERE key = 'home_sections';

-- Verify the fix
SELECT value FROM site_settings WHERE key = 'home_sections';
