-- Grant necessary permissions for admins table
GRANT SELECT ON admins TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON admins TO authenticated;