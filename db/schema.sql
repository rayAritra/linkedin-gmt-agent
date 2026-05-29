create table if not exists app_users (
  id bigserial primary key,
  email text not null unique,
  password_hash text not null,
  password_salt text not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id bigserial primary key,
  full_name text not null,
  headline text not null default '',
  company text not null default '',
  linkedin_url text not null unique,
  status text not null default 'new' check (status in ('new','contacted','replied','qualified','won')),
  score int check (score between 1 and 10),
  personalized_message text,
  created_at timestamptz not null default now()
);

create table if not exists watchlist_influencers (
  id bigserial primary key,
  name text not null,
  linkedin_url text not null unique,
  niche text not null default 'healthcare',
  active boolean not null default true,
  priority int not null default 100,
  created_at timestamptz not null default now()
);

create table if not exists discovered_engagers (
  id bigserial primary key,
  influencer_id bigint not null references watchlist_influencers(id) on delete cascade,
  full_name text not null,
  headline text not null default '',
  company text not null default '',
  linkedin_url text not null unique,
  discovered_at timestamptz not null default now()
);

create table if not exists influencer_posts (
  id bigserial primary key,
  influencer_id bigint not null references watchlist_influencers(id) on delete cascade,
  post_url text not null unique,
  discovered_at timestamptz not null default now()
);

create table if not exists outreach_queue (
  id bigserial primary key,
  lead_id bigint not null references leads(id) on delete cascade,
  channel text not null default 'linkedin',
  message text not null,
  status text not null default 'queued' check (status in ('queued','sent','replied','meeting_booked','failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pipeline_runs (
  id bigserial primary key,
  run_date date not null default current_date,
  influencers_checked int not null default 0,
  engagers_discovered int not null default 0,
  leads_qualified int not null default 0,
  messages_queued int not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists inbox_events (
  id bigserial primary key,
  lead_id bigint references leads(id) on delete set null,
  source text not null default 'manual',
  incoming_message text not null,
  suggested_reply text,
  approved_reply text,
  status text not null default 'draft' check (status in ('draft','approved','sent','replied','booked','closed')),
  created_at timestamptz not null default now()
);

alter table inbox_events add column if not exists approved_reply text;
alter table inbox_events drop constraint if exists inbox_events_status_check;
alter table inbox_events add constraint inbox_events_status_check
check (status in ('draft','approved','sent','replied','booked','closed'));

create index if not exists idx_watchlist_active_priority on watchlist_influencers(active, priority asc);
create index if not exists idx_outreach_status_created on outreach_queue(status, created_at desc);
create index if not exists idx_pipeline_runs_created on pipeline_runs(created_at desc);
create index if not exists idx_influencer_posts_influencer on influencer_posts(influencer_id, discovered_at desc);

insert into leads (full_name, headline, company, linkedin_url, status, score)
values
('Alex Johnson', 'Founder at RevBoost', 'RevBoost', 'https://linkedin.com/in/alex-johnson', 'new', 8),
('Priya Sharma', 'Growth Lead at ScaleOps', 'ScaleOps', 'https://linkedin.com/in/priya-sharma', 'replied', 9)
on conflict (linkedin_url) do nothing;

insert into watchlist_influencers (name, linkedin_url, niche, priority)
values
('Cody Schneider', 'https://www.linkedin.com/in/codyschneiderxx/', 'healthcare', 10),
('Justin Welsh', 'https://www.linkedin.com/in/justinwelsh/', 'healthcare', 20),
('Sahil Bloom', 'https://www.linkedin.com/in/sahilbloom/', 'healthcare', 30)
on conflict (linkedin_url) do nothing;
