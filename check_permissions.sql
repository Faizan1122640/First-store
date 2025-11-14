-- Check current permissions for admins table
SELECT grantee, table_name, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_schema = 'public' 
AND table_name = 'admins' 
AND grantee IN ('anon', 'authenticated');