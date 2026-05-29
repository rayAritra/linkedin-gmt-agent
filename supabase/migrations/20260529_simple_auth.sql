create table if not exists app_users (
  id bigserial primary key,
  email text not null unique,
  password_hash text not null,
  password_salt text not null,
  created_at timestamptz not null default now()
);

alter table app_users disable row level security;
alter table leads disable row level security;
