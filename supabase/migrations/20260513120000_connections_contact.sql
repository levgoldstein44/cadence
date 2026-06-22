-- Work / personal contact fields (shown behind profile “contact” popover)

alter table public.connections
  add column if not exists work_email text,
  add column if not exists personal_email text,
  add column if not exists phone text;

comment on column public.connections.work_email is 'Work email (optional)';
comment on column public.connections.personal_email is 'Personal email (optional)';
comment on column public.connections.phone is 'Phone number (optional)';
