create table if not exists leads (
  id bigserial primary key,
  full_name text not null,
  headline text not null default '',
  company text not null default '',
  linkedin_url text not null unique,
  status text not null default 'new' check (status in ('new','contacted','replied','qualified','won')),
  score int check (score between 1 and 10),
  personalized_message text,
  owner uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists leads_owner_created_idx on leads(owner, created_at desc);

alter table leads enable row level security;

create policy "users can read own leads" on leads
for select using (auth.uid() = owner);

create policy "users can insert own leads" on leads
for insert with check (auth.uid() = owner);

create policy "users can update own leads" on leads
for update using (auth.uid() = owner);

create policy "users can delete own leads" on leads
for delete using (auth.uid() = owner);
