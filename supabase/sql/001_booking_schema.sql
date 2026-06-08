create extension if not exists pgcrypto;

create table if not exists public.slots (
  id uuid primary key default gen_random_uuid(),
  start_time timestamptz not null,
  end_time timestamptz not null,
  service_label text not null default 'General repair',
  is_booked boolean not null default false,
  booked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint slots_valid_range check (end_time > start_time)
);

create unique index if not exists slots_unique_window
  on public.slots (start_time, end_time, service_label);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null references public.slots(id) on delete restrict,
  name text not null,
  email text not null,
  phone text not null,
  issue text not null default '',
  notification_status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists bookings_slot_id_idx on public.bookings(slot_id);
create index if not exists slots_start_time_idx on public.slots(start_time);

create or replace function public.claim_booking_slot(
  input_slot_id uuid,
  input_name text,
  input_email text,
  input_phone text,
  input_issue text default ''
)
returns table (
  booking_id uuid,
  slot_id uuid,
  start_time timestamptz,
  end_time timestamptz,
  is_booked boolean,
  service_label text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  locked_slot public.slots%rowtype;
  new_booking_id uuid;
begin
  update public.slots as s
  set is_booked = true,
      booked_at = now()
  where s.id = input_slot_id
    and s.is_booked = false
  returning s.* into locked_slot;

  if locked_slot.id is null then
    raise exception 'Slot already taken';
  end if;

  insert into public.bookings (slot_id, name, email, phone, issue)
  values (
    input_slot_id,
    trim(input_name),
    trim(input_email),
    trim(input_phone),
    coalesce(trim(input_issue), '')
  )
  returning id into new_booking_id;

  return query
  select
    new_booking_id,
    locked_slot.id,
    locked_slot.start_time,
    locked_slot.end_time,
    locked_slot.is_booked,
    locked_slot.service_label;
end;
$$;

alter table public.slots enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "public can read slots" on public.slots;
create policy "public can read slots"
  on public.slots
  for select
  to anon, authenticated
  using (true);

drop policy if exists "service role manages slots" on public.slots;
create policy "service role manages slots"
  on public.slots
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists "service role manages bookings" on public.bookings;
create policy "service role manages bookings"
  on public.bookings
  for all
  to service_role
  using (true)
  with check (true);

grant execute on function public.claim_booking_slot(uuid, text, text, text, text) to service_role;
