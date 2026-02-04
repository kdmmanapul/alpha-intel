-- Update role constraint to new hierarchy: user, admin, super_admin
-- Remove mexc_verified and moderator as they are no longer used as app roles
-- Discord roles are now stored in discord_roles column and used for access control

-- First update any existing mexc_verified or moderator roles to user
UPDATE user_roles SET role = 'user' WHERE role IN ('mexc_verified', 'moderator');

-- Drop old constraint and add new one
ALTER TABLE user_roles DROP CONSTRAINT IF EXISTS user_roles_role_check;
ALTER TABLE user_roles ADD CONSTRAINT user_roles_role_check
  CHECK (role IN ('user', 'admin', 'super_admin'));
