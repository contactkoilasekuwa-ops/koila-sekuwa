-- INVESTIGATION: What is actually in the database?
SELECT 
    id,
    title,
    subtitle,
    code,
    tone,
    is_active,
    display_order,
    start_date,
    end_date,
    created_at
FROM offers 
ORDER BY display_order;

-- Check RLS policies on offers table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'offers';
