-- Initialize homepage sections with Offers and Gallery hidden
-- Run this in Supabase SQL Editor

INSERT INTO site_settings (key, value)
VALUES ('home_sections', '[
  {"id": "hero", "label": "Hero Banner", "visible": true, "order": 1},
  {"id": "offers", "label": "Offers Strip", "visible": false, "order": 2},
  {"id": "popular", "label": "Popular Items", "visible": true, "order": 3},
  {"id": "about", "label": "About Us Story", "visible": true, "order": 4},
  {"id": "bestsellers", "label": "Our Most Loved Dishes", "visible": true, "order": 5},
  {"id": "location", "label": "Our Location", "visible": true, "order": 6},
  {"id": "blog", "label": "Blog Preview", "visible": true, "order": 7},
  {"id": "testimonials", "label": "Customer Reviews", "visible": true, "order": 8},
  {"id": "gallery", "label": "Moments by the Fire (Gallery)", "visible": false, "order": 9}
]'::jsonb)
ON CONFLICT (key)
DO UPDATE SET value = EXCLUDED.value;

-- Verify the result
SELECT key, value FROM site_settings WHERE key = 'home_sections';
