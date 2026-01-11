-- Drop the recursive policy
drop policy if exists "Admins can manage roles" on user_roles;

-- Create a security definer function to check admin (bypasses RLS)
create or replace function is_admin_bypass()
returns boolean as $$
  select exists (
    select 1 from user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$ language sql security definer;

-- Admins can manage roles using the security definer function
create policy "Admins can manage roles"
  on user_roles for all
  using (is_admin_bypass());
