-- Fix RLS policies for admins table to allow users to make themselves admins

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to view admins" ON admins;
DROP POLICY IF EXISTS "Allow users to make themselves admin" ON admins;
DROP POLICY IF EXISTS "Allow users to check their own admin status" ON admins;

-- Create new policies
CREATE POLICY "Allow authenticated users to view admins" ON admins
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Allow users to make themselves admin" ON admins
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow users to check their own admin status" ON admins
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);