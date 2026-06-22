-- JSON bag for Cadence-derived signals (depth meta, hex overrides, etc.)

alter table public.connections
  add column if not exists insights jsonb not null default '{}'::jsonb;

comment on column public.connections.insights is 'Cadence JSON: topics, chat_log_count, user_bond_rating, etc.';
