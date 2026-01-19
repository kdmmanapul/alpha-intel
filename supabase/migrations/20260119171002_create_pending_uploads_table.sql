create table pending_uploads (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  file_path text not null unique,
  bucket text not null default 'courses',
  upload_type text not null check (upload_type in ('video', 'thumbnail')),
  file_size bigint,
  course_id uuid references courses(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'orphaned')),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz default now(),
  confirmed_at timestamptz
);

create index idx_pending_uploads_status_expires on pending_uploads(status, expires_at);
create index idx_pending_uploads_file_path on pending_uploads(file_path);
create index idx_pending_uploads_user_id on pending_uploads(user_id);

alter table pending_uploads enable row level security;

create policy "Users can view their own pending uploads"
  on pending_uploads for select
  using (auth.uid() = user_id);

create policy "Users can insert their own pending uploads"
  on pending_uploads for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own pending uploads"
  on pending_uploads for update
  using (auth.uid() = user_id);

create policy "Users can delete their own pending uploads"
  on pending_uploads for delete
  using (auth.uid() = user_id);

create policy "Admins can manage all pending uploads"
  on pending_uploads for all
  using (
    auth.uid() in (
      select user_id from user_roles where role = 'admin'
    )
  );
