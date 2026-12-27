-- Everything the panel keeps. The app itself may only read and write rows: see scripts/app-role.sql.
-- "created_at" has milliseconds like the app, because lists continue after the time of their last row.

-- One bad query must not hold a connection forever. Set here and not by the app, because connection poolers refuse it from there.
do $$
begin
  execute format('alter database %I set statement_timeout = %L', current_database(), '15s');
  execute format('alter database %I set idle_in_transaction_session_timeout = %L', current_database(), '15s');
end $$;

create function touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create function refuse_change() returns trigger language plpgsql as $$
begin
  raise exception 'The audit log cannot be changed' using errcode = 'insufficient_privilege';
end $$;

-- People -------------------------------------------------------------------------------------------------------------------------

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email) and length(email) between 3 and 254),
  name text not null check (length(name) between 1 and 120),
  role text not null check (role in ('owner', 'editor', 'accounts', 'viewer')),
  is_active boolean not null default true,
  -- Argon2id. Empty until the person has opened the invitation.
  password_hash text,
  password_changed_at timestamptz,
  -- Encrypted with a key that is not in the database
  mfa_secret text,
  mfa_enabled_at timestamptz,
  -- The last time step that was used, so that a code works once
  mfa_last_step bigint not null default 0,
  created_at timestamptz(3) not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create unique index users_email_key on users (email) where deleted_at is null;
create trigger users_touch before update on users for each row execute function touch_updated_at();

create table sessions (
  id uuid primary key default gen_random_uuid(),
  -- SHA-256 of the token in the cookie, so that a copy of the database opens nothing
  token_hash bytea not null unique,
  user_id uuid not null references users (id) on delete cascade,
  -- pending: the password was right, the code of the second step is still missing
  state text not null check (state in ('pending', 'active')),
  ip text,
  user_agent text,
  created_at timestamptz(3) not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index sessions_user on sessions (user_id, last_seen_at desc);
create index sessions_expiry on sessions (expires_at);

-- Links that work once: invitations and new passwords
create table user_tokens (
  id uuid primary key default gen_random_uuid(),
  token_hash bytea not null unique,
  user_id uuid not null references users (id) on delete cascade,
  purpose text not null check (purpose in ('invite', 'reset')),
  created_at timestamptz(3) not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index user_tokens_user on user_tokens (user_id, purpose);

create table recovery_codes (
  user_id uuid not null references users (id) on delete cascade,
  code_hash bytea not null,
  used_at timestamptz,
  primary key (user_id, code_hash)
);

-- Website ------------------------------------------------------------------------------------------------------------------------

-- One row for each part of SiteDoc (lib/cms/types.ts) that differs from what is written in content/
create table site_parts (
  state text not null check (state in ('draft', 'live')),
  key text not null check (length(key) between 1 and 40),
  value jsonb not null,
  -- Counts on for the whole table, so that a part that was removed and comes back never has a version somebody still knows from before
  version bigint generated always as identity,
  updated_by uuid references users (id) on delete set null,
  created_at timestamptz(3) not null default now(),
  updated_at timestamptz not null default now(),
  primary key (state, key)
);
create trigger site_parts_touch before update on site_parts for each row execute function touch_updated_at();

create table site_versions (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  user_id uuid references users (id) on delete set null,
  note text not null default '',
  changes jsonb not null,
  is_switch boolean not null default false,
  created_at timestamptz(3) not null default now()
);
create index site_versions_newest on site_versions (created_at desc, id);

create table uploads (
  id uuid primary key default gen_random_uuid(),
  -- The random name in the storage
  path text not null unique,
  url text unique,
  -- What the file was called on the device, for the history
  name text not null check (length(name) between 1 and 200),
  mime text not null,
  size bigint not null check (size > 0),
  status text not null default 'pending' check (status in ('pending', 'ready')),
  user_id uuid references users (id) on delete set null,
  -- Set by the daily job when neither the site nor a kept version needs the file any more
  unused_since timestamptz,
  created_at timestamptz(3) not null default now(),
  updated_at timestamptz not null default now()
);
create index uploads_status on uploads (status, created_at);
create index uploads_user on uploads (user_id, created_at);
create trigger uploads_touch before update on uploads for each row execute function touch_updated_at();

-- Business -----------------------------------------------------------------------------------------------------------------------

-- Our own details. One row. The bank account and the PAN in it are encrypted.
create table business (
  id integer primary key default 1 check (id = 1),
  details jsonb not null,
  version integer not null default 1,
  created_at timestamptz(3) not null default now(),
  updated_at timestamptz not null default now()
);
create trigger business_touch before update on business for each row execute function touch_updated_at();

create table clients (
  id text primary key check (length(id) between 1 and 64),
  name text not null,
  company text not null default '',
  email text not null default '',
  phone text not null default '',
  gstin text not null default '',
  address text not null default '',
  city text not null default '',
  state text not null default '',
  pincode text not null default '',
  notes text not null default '',
  version integer not null default 1,
  created_at timestamptz(3) not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index clients_newest on clients (created_at desc, id) where deleted_at is null;
create trigger clients_touch before update on clients for each row execute function touch_updated_at();

create table leads (
  id text primary key check (length(id) between 1 and 64),
  name text not null,
  contact text not null default '',
  records text not null default '',
  clips text not null default '',
  delivery text not null default '',
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'talking', 'quoted', 'won', 'lost')),
  source text not null default '',
  notes text not null default '',
  client_id text references clients (id) on delete set null,
  follow_up date,
  -- Stays the same when a visitor sends the form again
  submission_id uuid unique,
  version integer not null default 1,
  created_at timestamptz(3) not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index leads_newest on leads (created_at desc, id) where deleted_at is null;
create index leads_client on leads (client_id);
create trigger leads_touch before update on leads for each row execute function touch_updated_at();

create table papers (
  id text primary key check (length(id) between 1 and 64),
  kind text not null check (kind in ('quote', 'invoice')),
  number text not null check (length(number) between 1 and 40),
  status text not null check (status in ('draft', 'sent', 'accepted', 'declined', 'cancelled')),
  -- Empty after the client was deleted. The paper keeps their details below.
  client_id text references clients (id) on delete set null,
  client jsonb not null,
  date date not null,
  until date not null,
  discount_type text not null check (discount_type in ('percent', 'amount')),
  discount_value numeric(14, 2) not null check (discount_value >= 0),
  tax_rate numeric(5, 2) not null check (tax_rate between 0 and 100),
  notes text not null default '',
  terms text not null default '',
  -- Our details on the day it was sent, encrypted like in "business"
  business jsonb,
  quote_id text references papers (id) on delete set null,
  version integer not null default 1,
  created_at timestamptz(3) not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (until >= date),
  check (kind = 'quote' or status in ('draft', 'sent', 'cancelled')),
  check (kind = 'invoice' or status <> 'cancelled')
);
create unique index papers_number on papers (kind, lower(number)) where deleted_at is null;
create index papers_newest on papers (created_at desc, id) where deleted_at is null;
create index papers_client on papers (client_id);
create index papers_quote on papers (quote_id);
create trigger papers_touch before update on papers for each row execute function touch_updated_at();

create table paper_items (
  paper_id text not null references papers (id) on delete cascade,
  id text not null check (length(id) between 1 and 64),
  position integer not null check (position >= 0),
  description text not null,
  detail text not null default '',
  quantity numeric(12, 3) not null check (quantity >= 0),
  rate numeric(14, 2) not null check (rate >= 0),
  primary key (paper_id, id)
);

create table payments (
  paper_id text not null references papers (id) on delete cascade,
  id text not null check (length(id) between 1 and 64),
  date date not null,
  amount numeric(14, 2) not null check (amount > 0),
  method text not null default '',
  reference text not null default '',
  primary key (paper_id, id)
);

-- Operation ----------------------------------------------------------------------------------------------------------------------

create table audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid,
  author text not null,
  area text not null check (area in ('site', 'office', 'system')),
  -- For machines, e.g. "auth.login_failed"
  event text not null,
  -- For people
  text text not null,
  request_id text,
  details jsonb
);
create index audit_log_newest on audit_log (area, id desc);
create index audit_log_event on audit_log (event, at desc);
create trigger audit_log_fixed before update or delete on audit_log for each row execute function refuse_change();
create trigger audit_log_kept before truncate on audit_log for each statement execute function refuse_change();

-- Counters of the current window. A key is overwritten when its window has passed, and the daily job deletes the rest.
create unlogged table rate_limits (
  key text primary key,
  count integer not null,
  expires_at timestamptz not null
);
create index rate_limits_expiry on rate_limits (expires_at);

-- Answers to requests that may arrive twice
create table idempotency_keys (
  key text primary key,
  request_hash bytea not null,
  answer jsonb,
  created_at timestamptz(3) not null default now()
);
create index idempotency_keys_age on idempotency_keys (created_at);

-- Work that may fail and is tried again: emails and messages to other services
create table jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  payload jsonb not null,
  attempts integer not null default 0,
  status text not null default 'waiting' check (status in ('waiting', 'done', 'dead')),
  last_error text,
  run_after timestamptz not null default now(),
  created_at timestamptz(3) not null default now(),
  updated_at timestamptz not null default now()
);
create index jobs_next on jobs (run_after) where status = 'waiting';
create trigger jobs_touch before update on jobs for each row execute function touch_updated_at();
