-- Create user_roles table
create table user_roles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table user_roles enable row level security;

-- Users can read their own role
create policy "Users can read own role"
  on user_roles for select
  using (auth.uid() = user_id);

-- Only admins can manage roles (bootstrap first admin via SQL)
create policy "Admins can manage roles"
  on user_roles for all
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid() and role = 'admin'
    )
  );

-- Update articles RLS policy to use user_roles table
drop policy if exists "Admins can manage articles" on articles;

create policy "Admins can manage articles"
  on articles for all
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid() and role = 'admin'
    )
  );

-- Create function to check if user is admin (for convenience)
create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$ language sql security definer;
