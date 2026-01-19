create table courses (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  duration text,
  instructor text not null,
  instructor_bio text,
  instructor_image text,
  category text not null,
  thumbnail_url text,
  thumbnail_path text,
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced')),
  views integer default 0,
  rating decimal(2,1),
  content text,
  video_url text,
  video_path text,
  tags text[] default '{}',
  author_id uuid references auth.users(id),
  author_name text,
  status text default 'draft' check (status in ('draft', 'published')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table courses enable row level security;

create policy "Public can read published courses"
  on courses for select
  using (status = 'published');

create policy "Admins can manage courses"
  on courses for all
  using (
    auth.uid() in (
      select user_id from user_roles where role = 'admin'
    )
  );
