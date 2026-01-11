create table articles (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  content text not null,
  excerpt text,
  category text,
  image_url text,
  author_id uuid references auth.users(id),
  author_name text,
  status text default 'draft' check (status in ('draft', 'published')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table articles enable row level security;

create policy "Public can read published articles"
  on articles for select
  using (status = 'published');

create policy "Admins can manage articles"
  on articles for all
  using (
    auth.jwt() -> 'user_metadata' ->> 'role' = 'admin'
  );
