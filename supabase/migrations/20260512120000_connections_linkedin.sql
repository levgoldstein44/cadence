-- Run in Supabase SQL editor or via CLI migrate.
-- Optional profile fields for connections (LinkedIn + pasted career context).

alter table public.connections
  add column if not exists linkedin_url text,
  add column if not exists education text,
  add column if not exists work_experience text;

comment on column public.connections.linkedin_url is 'Public LinkedIn profile URL';
comment on column public.connections.education is 'School / degree summary (often pasted from LinkedIn)';
comment on column public.connections.work_experience is 'Work history overview (often pasted from LinkedIn)';
