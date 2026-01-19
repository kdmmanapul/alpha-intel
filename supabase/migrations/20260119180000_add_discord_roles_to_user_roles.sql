-- Add discord_roles column to store raw Discord role IDs
alter table user_roles add column if not exists discord_roles text[] default '{}';

-- Add updated_at column to track last sync
alter table user_roles add column if not exists updated_at timestamp with time zone default now();

-- Update role check to allow more roles (premium, moderator, etc.)
alter table user_roles drop constraint if exists user_roles_role_check;
alter table user_roles add constraint user_roles_role_check
  check (role in ('user', 'admin', 'premium', 'moderator'));
