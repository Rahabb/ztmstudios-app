-- Row level security: each client sees only their own orders; ZTM admins see everything.
-- Clients never update orders directly. They place an order, approve a draft or ask for a
-- change through the functions below, so stage, price and payment can't be forged.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.owns_order(o uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.orders where id = o and client_id = auth.uid());
$$;

create or replace function public.can_see_order(o uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or public.owns_order(o);
$$;

alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.order_files enable row level security;
alter table public.change_requests enable row level security;
alter table public.messages enable row level security;
alter table public.push_tokens enable row level security;

-- profiles
create policy "profiles: read own, admins read all" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Only name, brokerage and notify are editable by the client.
revoke update on public.profiles from authenticated;
grant update (name, brokerage, notify) on public.profiles to authenticated;

-- packages: anyone, signed in or not, can read the active list
create policy "packages: read active" on public.packages
  for select to anon, authenticated using (active or public.is_admin());
create policy "packages: admins write" on public.packages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- orders
create policy "orders: read own, admins read all" on public.orders
  for select to authenticated using (client_id = auth.uid() or public.is_admin());
create policy "orders: admins update" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "orders: admins delete" on public.orders
  for delete to authenticated using (public.is_admin());
-- no insert policy: orders are placed through place_order()

-- order_events: read along with the order; written only by the trigger
create policy "events: read with order" on public.order_events
  for select to authenticated using (public.can_see_order(order_id));

-- order_files
create policy "files: read with order" on public.order_files
  for select to authenticated using (public.can_see_order(order_id));
create policy "files: client adds own uploads before production" on public.order_files
  for insert to authenticated
  with check (
    uploaded_by = auth.uid()
    and kind in ('photo', 'plan', 'logo')
    and exists (select 1 from public.orders o where o.id = order_id and o.client_id = auth.uid() and o.stage in ('received', 'invoiced'))
  );
create policy "files: admins add and remove anything" on public.order_files
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- change_requests: read with order; written through request_change()
create policy "changes: read with order" on public.change_requests
  for select to authenticated using (public.can_see_order(order_id));

-- messages
create policy "messages: read with order" on public.messages
  for select to authenticated using (public.can_see_order(order_id));
create policy "messages: client writes in own order" on public.messages
  for insert to authenticated
  with check (sender_id = auth.uid() and from_ztm = false and public.owns_order(order_id));
create policy "messages: admins write as ZTM" on public.messages
  for insert to authenticated
  with check (sender_id = auth.uid() and from_ztm = true and public.is_admin());

-- push_tokens
create policy "push: own tokens" on public.push_tokens
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Grants. RLS decides which rows; these decide which tables the API roles can touch.
grant usage on schema public to anon, authenticated;
grant select on public.packages to anon, authenticated;
grant select on public.profiles, public.orders, public.order_events, public.order_files, public.change_requests, public.messages to authenticated;
grant insert on public.order_files, public.messages to authenticated;
grant select, insert, update, delete on public.push_tokens to authenticated;
grant update, delete on public.orders to authenticated;
grant insert, update, delete on public.packages, public.order_files to authenticated;
revoke all on public.order_events from anon;

/* ---------- client actions ---------- */

-- Place an order from the 4 steps. Returns the new order id.
create or replace function public.place_order(
  p_address text,
  p_property_type text,
  p_package_id text,
  p_due_date date default null,
  p_notes text default '',
  p_photo_count integer default 0
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  insert into public.orders (client_id, address, property_type, package_id, due, due_date, notes, photo_count)
  values (auth.uid(), trim(p_address), coalesce(p_property_type, ''), p_package_id,
          case when p_due_date is null then 'none' else 'date' end, p_due_date,
          coalesce(p_notes, ''), greatest(coalesce(p_photo_count, 0), 0))
  returning id into new_id;
  return new_id;
end;
$$;

-- Approve the current draft. Only the client who owns the order, only when a draft is ready.
create or replace function public.approve_draft(p_order uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orders set stage = 'delivered'
  where id = p_order and client_id = auth.uid() and stage = 'draft';
  if not found then
    raise exception 'no draft to approve' using errcode = '42501';
  end if;
end;
$$;

-- Ask for a change pinned to a second of the draft. Also posts it in the order's chat.
create or replace function public.request_change(p_order uuid, p_at_seconds integer, p_picks text[], p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
  body text;
begin
  select * into o from public.orders where id = p_order and client_id = auth.uid() and stage = 'draft' for update;
  if not found then
    raise exception 'no draft to change' using errcode = '42501';
  end if;
  insert into public.change_requests (order_id, draft_no, at_seconds, picks, note, created_by)
  values (o.id, o.draft_no, greatest(coalesce(p_at_seconds, 0), 0), coalesce(p_picks, '{}'), coalesce(trim(p_note), ''), auth.uid());
  body := 'Change at ' || (greatest(coalesce(p_at_seconds, 0), 0) / 60) || ':' || lpad((greatest(coalesce(p_at_seconds, 0), 0) % 60)::text, 2, '0') || ': '
          || array_to_string(coalesce(p_picks, '{}') || case when coalesce(trim(p_note), '') = '' then '{}'::text[] else array[trim(p_note)] end, '. ');
  insert into public.messages (order_id, sender_id, from_ztm, body) values (o.id, auth.uid(), false, body);
  update public.orders set stage = 'revisions' where id = o.id;
end;
$$;

/* ---------- ZTM team actions ---------- */

-- Move an order to a stage. Going from revisions to draft counts a new draft.
create or replace function public.admin_set_stage(p_order uuid, p_stage public.order_stage)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'admins only' using errcode = '42501';
  end if;
  update public.orders
  set stage = p_stage,
      draft_no = case when stage = 'revisions' and p_stage = 'draft' then draft_no + 1 else draft_no end,
      paid_at = case when p_stage = 'production' and paid_at is null then now() else paid_at end
  where id = p_order;
end;
$$;

revoke all on function public.place_order(text, text, text, date, text, integer) from public, anon;
revoke all on function public.approve_draft(uuid) from public, anon;
revoke all on function public.request_change(uuid, integer, text[], text) from public, anon;
revoke all on function public.admin_set_stage(uuid, public.order_stage) from public, anon;
grant execute on function public.place_order(text, text, text, date, text, integer) to authenticated;
grant execute on function public.approve_draft(uuid) to authenticated;
grant execute on function public.request_change(uuid, integer, text[], text) to authenticated;
grant execute on function public.admin_set_stage(uuid, public.order_stage) to authenticated;

/* ---------- storage ---------- */
-- uploads/<order id>/...  client photos, plan, logo
-- films/<order id>/...    drafts and finals from ZTM
insert into storage.buckets (id, name, public) values ('uploads', 'uploads', false), ('films', 'films', false)
on conflict (id) do nothing;

create or replace function public.order_from_path(p text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  return split_part(p, '/', 1)::uuid;
exception when others then
  return null;
end;
$$;

create policy "storage: read files of visible orders" on storage.objects
  for select to authenticated
  using (bucket_id in ('uploads', 'films') and public.can_see_order(public.order_from_path(name)));
create policy "storage: clients upload to own orders before production" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'uploads'
    and exists (select 1 from public.orders o where o.id = public.order_from_path(name) and o.client_id = auth.uid() and o.stage in ('received', 'invoiced'))
  );
create policy "storage: admins manage films and uploads" on storage.objects
  for all to authenticated
  using (bucket_id in ('uploads', 'films') and public.is_admin())
  with check (bucket_id in ('uploads', 'films') and public.is_admin());

/* ---------- realtime ---------- */
alter publication supabase_realtime add table public.orders, public.messages, public.order_files;
