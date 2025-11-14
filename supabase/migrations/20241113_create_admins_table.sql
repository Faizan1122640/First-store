-- Create admins table for admin role management
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- Create policies for admins table
-- Allow admins to read all admin records
CREATE POLICY "Admins can read all admin records" ON public.admins
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE id = auth.uid()
        )
    );

-- Allow super admins to manage all admin records
CREATE POLICY "Super admins can manage all admin records" ON public.admins
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Allow users to read their own admin record
CREATE POLICY "Users can read their own admin record" ON public.admins
    FOR SELECT USING (id = auth.uid());

-- Grant permissions
GRANT SELECT ON public.admins TO anon;
GRANT SELECT ON public.admins TO authenticated;
GRANT ALL ON public.admins TO service_role;

-- Create function to automatically create admin record for the first user
CREATE OR REPLACE FUNCTION public.create_first_admin()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if this is the first user (no admins exist yet)
    IF NOT EXISTS (SELECT 1 FROM public.admins LIMIT 1) THEN
        INSERT INTO public.admins (id, role)
        VALUES (NEW.id, 'super_admin');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically make first user an admin
CREATE TRIGGER trigger_create_first_admin
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.create_first_admin();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER trigger_update_admins_updated_at
    BEFORE UPDATE ON public.admins
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();