-- Equine Manager - Authentication Schema
-- Run this AFTER schema.sql and schema-herds.sql

-- ============================================
-- USER PROFILES
-- ============================================
-- Links Supabase auth.users to app-specific data
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_profiles_email ON user_profiles(email);

-- ============================================
-- INVITATIONS
-- ============================================
CREATE TABLE invitations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
    invited_by UUID REFERENCES user_profiles(id),
    invited_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days',
    accepted_at TIMESTAMPTZ,
    UNIQUE(email, accepted_at) -- Allow re-inviting if not accepted
);

CREATE INDEX idx_invitations_token ON invitations(token);
CREATE INDEX idx_invitations_email ON invitations(email);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to check if an email has a valid (unused, unexpired) invitation
-- Returns invitation details if token is valid
CREATE OR REPLACE FUNCTION check_invitation(p_token TEXT)
RETURNS TABLE (
    invitation_id UUID,
    email TEXT,
    role TEXT,
    is_valid BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        i.id,
        i.email,
        i.role,
        (i.accepted_at IS NULL AND i.expires_at > NOW()) AS is_valid
    FROM invitations i
    WHERE i.token = p_token;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark invitation as accepted and create user profile
CREATE OR REPLACE FUNCTION accept_invitation(
    p_token TEXT, 
    p_user_id UUID,
    p_full_name TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_invitation invitations%ROWTYPE;
BEGIN
    -- Get and lock the invitation
    SELECT * INTO v_invitation
    FROM invitations
    WHERE token = p_token
    FOR UPDATE;
    
    -- Check if valid
    IF v_invitation.id IS NULL THEN
        RETURN FALSE;
    END IF;
    
    IF v_invitation.accepted_at IS NOT NULL THEN
        RETURN FALSE;
    END IF;
    
    IF v_invitation.expires_at < NOW() THEN
        RETURN FALSE;
    END IF;
    
    -- Mark as accepted
    UPDATE invitations
    SET accepted_at = NOW()
    WHERE id = v_invitation.id;
    
    -- Create user profile with full_name
    INSERT INTO user_profiles (id, email, full_name, role)
    VALUES (p_user_id, v_invitation.email, p_full_name, v_invitation.role);
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for updated_at
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- User profiles: Users can read all profiles, only update their own
CREATE POLICY "Users can view all profiles"
    ON user_profiles FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Users can update own profile"
    ON user_profiles FOR UPDATE
    TO authenticated
    USING (id = auth.uid());

-- Invitations: Only admins can manage invitations
CREATE POLICY "Admins can manage invitations"
    ON invitations FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- NOTE: We do NOT grant direct table access to anon for invitations.
-- The check_invitation function uses SECURITY DEFINER to bypass RLS safely.

-- ============================================
-- GRANT EXECUTE ON FUNCTIONS
-- ============================================
-- These are CRITICAL - without them, the RPC calls will fail!

-- Allow anon (unauthenticated) to check invitations during registration
GRANT EXECUTE ON FUNCTION check_invitation(TEXT) TO anon;
GRANT EXECUTE ON FUNCTION check_invitation(TEXT) TO authenticated;

-- Allow both anon and authenticated to accept invitations
-- (anon needed if email confirmation is enabled and user isn't auto-logged-in)
GRANT EXECUTE ON FUNCTION accept_invitation(TEXT, UUID, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION accept_invitation(TEXT, UUID, TEXT) TO authenticated;

-- ============================================
-- IMPORTANT: SUPABASE CONFIGURATION REQUIRED
-- ============================================
-- 
-- You MUST disable email confirmation in Supabase for this flow to work:
-- 
-- 1. Go to Authentication > Providers > Email
-- 2. DISABLE "Confirm email" toggle
-- 
-- Without this, users will be stuck after registration because:
-- - They won't receive a confirmation email (we don't send one)
-- - They can't log in until email is confirmed
--
-- Alternatively, you could modify this schema to use Supabase's 
-- built-in invite flow, but that requires email configuration.
--
-- ============================================
-- SEED FIRST ADMIN
-- ============================================
-- After creating your first user via Supabase Auth dashboard,
-- run this to make them an admin:
--
-- INSERT INTO user_profiles (id, email, full_name, role)
-- VALUES (
--     'YOUR-USER-UUID-HERE',
--     'admin@example.com',
--     'Admin User',
--     'admin'
-- );
