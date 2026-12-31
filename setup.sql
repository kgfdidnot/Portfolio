-- Portfolio database for Muhammad Haris.
-- Run this once in the Supabase SQL editor.
-- Then create the owner in Authentication → Users:
--   email: mharis.rmp@gmail.com
--   turn on "Auto Confirm User"
-- In Authentication → Sign In / Providers → Email, turn off "Allow new users to sign up".

create table if not exists public.profile (
  id integer primary key check (id = 1),
  data jsonb not null default '{}'::jsonb
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('project', 'certificate', 'experience')),
  title text not null,
  description text not null default '',
  image_url text,
  link text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now(),
  constraint messages_name_length check (char_length(name) between 1 and 80),
  constraint messages_email_length check (char_length(email) between 3 and 120),
  constraint messages_body_length check (char_length(message) between 1 and 2000)
);

create index if not exists items_type_position_idx on public.items (type, position);
create index if not exists messages_created_at_idx on public.messages (created_at desc);

create or replace function public.is_owner()
returns boolean
language sql
stable
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'mharis.rmp@gmail.com';
$$;

revoke all on function public.is_owner() from public;
grant execute on function public.is_owner() to anon, authenticated;

alter table public.profile enable row level security;
alter table public.items enable row level security;
alter table public.messages enable row level security;

drop policy if exists "public reads profile" on public.profile;
drop policy if exists "owner updates profile" on public.profile;
drop policy if exists "public reads items" on public.items;
drop policy if exists "owner inserts items" on public.items;
drop policy if exists "owner updates items" on public.items;
drop policy if exists "owner deletes items" on public.items;
drop policy if exists "anyone sends a message" on public.messages;
drop policy if exists "owner reads messages" on public.messages;
drop policy if exists "owner deletes messages" on public.messages;

create policy "public reads profile" on public.profile
  for select using (true);
create policy "owner updates profile" on public.profile
  for update using (public.is_owner()) with check (public.is_owner());

create policy "public reads items" on public.items
  for select using (true);
create policy "owner inserts items" on public.items
  for insert with check (public.is_owner());
create policy "owner updates items" on public.items
  for update using (public.is_owner()) with check (public.is_owner());
create policy "owner deletes items" on public.items
  for delete using (public.is_owner());

create policy "anyone sends a message" on public.messages
  for insert with check (
    char_length(name) between 1 and 80
    and char_length(email) between 3 and 120
    and position('@' in email) > 1
    and char_length(message) between 1 and 2000
  );
create policy "owner reads messages" on public.messages
  for select using (public.is_owner());
create policy "owner deletes messages" on public.messages
  for delete using (public.is_owner());

grant select on public.profile to anon, authenticated;
grant update on public.profile to authenticated;
grant select on public.items to anon, authenticated;
grant insert, update, delete on public.items to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, delete on public.messages to authenticated;

insert into public.profile (id, data)
values (
  1,
  $json${
    "name": "Muhammad Haris",
    "role": "Vibe engineering with AI",
    "headline_bold": "Building",
    "headline": "with AI, learning every day",
    "about": "I am a 2nd year I.C.S student at Students Inn College, Faisalabad. I build projects with AI and I am currently a beginner, learning as I go.",
    "skills": "Vibe engineering with AI",
    "photo_url": "",
    "email": "mharis.rmp@gmail.com",
    "linkedin": "https://www.linkedin.com/in/muhammad-h-9b989b454/",
    "github": "https://github.com/kgfdidnot",
    "location": "Faisalabad"
  }$json$::jsonb
)
on conflict (id) do nothing;

insert into public.items (type, title, description, link, position)
select type, title, description, link, position
from (
  values
    ('project'::text, 'ORISIS Kanban'::text, 'A team board with sticky notes and swimlanes.'::text, 'https://vibe-engineering-with-ai-kanban-pro-three.vercel.app/'::text, 1),
    ('project', 'StudyMate AI', 'Subjects, tasks, notes and an AI tutor for students.', 'https://study-mate-eta-lac.vercel.app/', 2),
    ('project', 'Little World Explorers', 'A small puzzle game.', 'https://gaming-app-jade.vercel.app/', 3),
    ('experience', 'Beginner, currently learning', 'I.C.S 2nd year, Students Inn College, Faisalabad.', null, 1)
) as seed(type, title, description, link, position)
where not exists (select 1 from public.items);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'images',
  'images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public reads images" on storage.objects;
drop policy if exists "owner uploads images" on storage.objects;
drop policy if exists "owner updates images" on storage.objects;
drop policy if exists "owner deletes images" on storage.objects;

create policy "public reads images" on storage.objects
  for select using (bucket_id = 'images');
create policy "owner uploads images" on storage.objects
  for insert with check (bucket_id = 'images' and public.is_owner());
create policy "owner updates images" on storage.objects
  for update using (bucket_id = 'images' and public.is_owner())
  with check (bucket_id = 'images' and public.is_owner());
create policy "owner deletes images" on storage.objects
  for delete using (bucket_id = 'images' and public.is_owner());
