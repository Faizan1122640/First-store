-- Check what's actually in the admins table
SELECT 
    a.id,
    a.role,
    a.created_at,
    a.updated_at,
    u.email as user_email
FROM admins a
JOIN auth.users u ON a.id = u.id
ORDER BY a.created_at DESC;