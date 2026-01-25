-- Rename premium role to mexc_verified
-- Update the role check constraint
alter table user_roles drop constraint if exists user_roles_role_check;
alter table user_roles add constraint user_roles_role_check
  check (role in ('user', 'admin', 'mexc_verified', 'moderator'));

-- Update existing premium roles to mexc_verified
update user_roles set role = 'mexc_verified' where role = 'premium';
