-- Check if your offers have is_active set to true
SELECT 
    id,
    title, 
    code,
    is_active,
    display_order,
    created_at
FROM offers 
ORDER BY display_order;

-- If is_active is false or null, update it to true
UPDATE offers 
SET is_active = true 
WHERE is_active = false OR is_active IS NULL;

-- Verify the update
SELECT 'After update:' as status;
SELECT id, title, code, is_active FROM offers ORDER BY display_order;
