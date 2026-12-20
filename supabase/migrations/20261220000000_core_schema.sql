-- ZTM Studios v1 schema: clients, packages, orders, status history, files, change requests,
-- messages and push tokens. Row level security is in the next migration.

create extension if not exists pgcrypto;

-- One row per signed-in person. Created automatically when someone first signs in.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  name text not null default '',
  brokerage text not null default '',
  notify boolean not null default true,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Film packages. Names and prices are placeholders until ZTM sets them.
create table public.packages (
  id text primary key,
  name text not null,
  category text not null,
  description text not null default '',
  price_cents integer check (price_cents is null or price_cents >= 0),
  currency text not null default 'CAD',
  active boolean not null default true,
  sort integer not null default 0
);

insert into public.packages (id, name, category, description, sort) values
  ('listing', 'Listing film', 'Listings', 'One property, told as a short cinematic reel.', 1),
  ('build', 'Build story', 'New builds', 'Your project, from empty lot to finished build.', 2),
  ('market', 'Market explainer', 'Market updates', 'A voiced update on your market, in your brand.', 3);

-- received -> invoiced -> production -> draft -> (revisions -> draft)* -> delivered
create type public.order_stage as enum ('received', 'invoiced', 'production', 'draft', 'revisions', 'delivered');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  address text not null check (length(trim(address)) >= 5),
  property_type text not null default '',
  package_id text not null references public.packages (id),
  due text not null default 'none' check (due in ('none', 'date')),
  due_date date,
  notes text not null default '',
  photo_count integer not null default 0 check (photo_count >= 0),
  stage public.order_stage not null default 'received',
  draft_no integer not null default 1 check (draft_no >= 1),
  price_cents integer check (price_cents is null or price_cents >= 0),
  currency text not null default 'CAD',
  stripe_invoice_id text,
  invoice_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint due_date_set check (due = 'none' or due_date is not null)
);
create index orders_client_idx on public.orders (client_id, created_at desc);
create index orders_stage_idx on public.orders (stage, created_at desc);

-- Every status change, for the dated tracker.
create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  stage public.order_stage not null,
  draft_no integer not null default 1,
  actor uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index order_events_order_idx on public.order_events (order_id, created_at);

-- Files in storage. Clients add photos, a plan and a logo; ZTM adds drafts and finals.
create type public.file_kind as enum ('photo', 'plan', 'logo', 'draft', 'final_vertical', 'final_wide');

create table public.order_files (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  kind public.file_kind not null,
  bucket text not null check (bucket in ('uploads', 'films')),
  path text not null unique,
  name text not null default '',
  draft_no integer,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint path_in_order_folder check (split_part(path, '/', 1) = order_id::text),
  constraint bucket_matches_kind check ((kind in ('photo', 'plan', 'logo')) = (bucket = 'uploads'))
);
create index order_files_order_idx on public.order_files (order_id, kind);

-- "Ask for a change", pinned to the second the client paused on.
create table public.change_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  draft_no integer not null,
  at_seconds integer not null default 0 check (at_seconds >= 0),
  picks text[] not null default '{}',
  note text not null default '',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint has_content check (cardinality(picks) > 0 or length(trim(note)) > 0)
);

-- One chat per order.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete set null,
  from_ztm boolean not null default false,
  body text not null check (length(trim(body)) > 0 and length(body) <= 4000),
  created_at timestamptz not null default now()
);
create index messages_order_idx on public.messages (order_id, created_at);

-- Expo push tokens, one row per device.
create table public.push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null default '',
  updated_at timestamptz not null default now()
);

-- Keep updated_at fresh and record each stage change.
create or replace function public.orders_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger orders_touch before update on public.orders
  for each row execute function public.orders_touch();

create or replace function public.orders_log_stage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.stage is distinct from old.stage or new.draft_no is distinct from old.draft_no then
    insert into public.order_events (order_id, stage, draft_no, actor)
    values (new.id, new.stage, new.draft_no, auth.uid());
  end if;
  return new;
end;
$$;

create trigger orders_log_stage after insert or update on public.orders
  for each row execute function public.orders_log_stage();
