-- Matplanlegger: flere husholdninger i samme database, helt adskilt fra hverandre.
-- Lim inn alt i SQL Editor i Supabase og trykk Run. Trygt å kjøre flere ganger.
--
-- Før: alle i tabellen members kunne lese og endre alle rader i app_state.
-- Nå:  en bruker hører til én husholdning, og ser bare raden til den.
-- Data i app_state røres ikke. Den første husholdningen beholder id-en 'hjem', så eldre versjoner av appen virker som før.
begin;

create table if not exists public.households (
  id text primary key default gen_random_uuid()::text,
  name text not null default 'Hjemme' check (char_length(name) between 1 and 40),
  can_invite boolean not null default false,  -- kan slippe inn nye husholdninger
  created_at timestamptz not null default now()
);
-- Tilgangen følger brukeren (user_id), ikke e-postadressen, og hver bruker har høyst én husholdning.
create table if not exists public.household_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  household_id text not null references public.households(id) on delete cascade,
  joined_at timestamptz not null default now()
);
create index if not exists household_members_household on public.household_members(household_id);
create table if not exists public.household_invites (
  code text primary key,
  kind text not null check (kind in ('bli', 'ny')),  -- bli = bli med i husholdningen, ny = starte en egen
  household_id text not null references public.households(id) on delete cascade,
  uses_left integer not null,
  expires_at timestamptz not null
);
-- Ingen policyer: tabellene nås bare gjennom funksjonene under og av Edge Functions.
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invites enable row level security;
revoke all on public.households, public.household_members, public.household_invites from anon, authenticated;
grant select on public.household_members to service_role;

-- Flytt dagens medlemmer inn i husholdningen 'hjem' (bare første gang).
insert into public.households (id, name, can_invite) values ('hjem', 'Hjemme', true) on conflict (id) do nothing;
do $$ begin
  if not exists (select 1 from public.household_members where household_id = 'hjem') then
    insert into public.household_members (user_id, household_id)
      select u.id, 'hjem' from auth.users u join public.members m on lower(m.email) = lower(u.email)
      where u.email_confirmed_at is not null
      on conflict do nothing;
    if not exists (select 1 from public.household_members where household_id = 'hjem') then
      raise exception 'Fant ingen brukere for e-postene i members. Ingenting er endret.';
    end if;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'app_state_household') then
    alter table public.app_state add constraint app_state_household foreign key (id) references public.households(id) on delete cascade;
  end if;
end $$;

create or replace function public.my_household() returns text
language sql stable security definer set search_path = '' as $$
  select household_id from public.household_members where user_id = (select auth.uid());
$$;

-- Brukes av eldre versjoner av Edge Functions, som ikke kjenner til husholdninger.
-- Derfor betyr den fortsatt «med i den første husholdningen», så de aldri slipper inn eller varsler andre.
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_household() = 'hjem', false);
$$;

drop policy if exists "medlemmer leser" on public.app_state;
drop policy if exists "medlemmer endrer" on public.app_state;
drop policy if exists "husholdningen leser" on public.app_state;
drop policy if exists "husholdningen endrer" on public.app_state;
create policy "husholdningen leser" on public.app_state for select to authenticated
  using (id = (select public.my_household()));
create policy "husholdningen endrer" on public.app_state for update to authenticated
  using (id = (select public.my_household())) with check (id = (select public.my_household()));

create or replace function public.household_info() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('id', h.id, 'name', h.name, 'can_invite', h.can_invite,
    'members', (select json_agg(u.email order by m.joined_at, u.email) from public.household_members m join auth.users u on u.id = m.user_id where m.household_id = h.id))
  from public.households h where h.id = public.my_household();
$$;

-- Bruker opp én plass på en kode og gir tilbake husholdningen som laget den. Ikke tilgjengelig for appen.
create or replace function public.use_invite(p_code text, p_kind text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_id text;
begin
  if auth.uid() is null then raise exception 'Logg inn først.'; end if;
  if public.my_household() is not null then raise exception 'Du er allerede med i en husholdning.'; end if;
  update public.household_invites set uses_left = uses_left - 1
    where code = upper(regexp_replace(coalesce(p_code, ''), '[^0-9A-Za-z]', '', 'g')) and kind = p_kind and uses_left > 0 and expires_at > now()
    returning household_id into v_id;
  if v_id is null then raise exception 'Koden er feil, brukt opp eller utløpt. Be om en ny.'; end if;
  return v_id;
end $$;

create or replace function public.join_household(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_id text;
begin
  v_id := public.use_invite(p_code, 'bli');
  insert into public.household_members (user_id, household_id) values (auth.uid(), v_id);
  return v_id;
end $$;

create or replace function public.create_household(p_name text, p_code text, p_data jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare v_id text; v_name text := left(trim(coalesce(p_name, '')), 40);
begin
  if v_name = '' then raise exception 'Skriv et navn på husholdningen.'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 200000 then raise exception 'Ugyldig startliste.'; end if;
  perform public.use_invite(p_code, 'ny');
  insert into public.households (name) values (v_name) returning id into v_id;
  insert into public.app_state (id, data) values (v_id, p_data);
  insert into public.household_members (user_id, household_id) values (auth.uid(), v_id);
  return v_id;
end $$;

-- En ny kode erstatter den forrige av samme slag.
create or replace function public.create_invite(p_kind text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_id text := public.my_household(); v_code text := upper(left(replace(gen_random_uuid()::text, '-', ''), 12));
begin
  if v_id is null then raise exception 'Du er ikke med i en husholdning.'; end if;
  if p_kind not in ('bli', 'ny') or p_kind is null then raise exception 'Ukjent invitasjon.'; end if;
  if p_kind = 'ny' and not (select can_invite from public.households where id = v_id) then
    raise exception 'Husholdningen kan ikke invitere nye husholdninger.';
  end if;
  delete from public.household_invites where (household_id = v_id and kind = p_kind) or expires_at < now();
  insert into public.household_invites (code, kind, household_id, uses_left, expires_at)
    values (v_code, p_kind, v_id, case p_kind when 'bli' then 1 else 10 end, now() + case p_kind when 'bli' then interval '7 days' else interval '30 days' end);
  return v_code;
end $$;

create or replace function public.rename_household(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_name text := left(trim(coalesce(p_name, '')), 40);
begin
  if v_name = '' then raise exception 'Skriv et navn på husholdningen.'; end if;
  update public.households set name = v_name where id = public.my_household();
end $$;

-- Den siste som går ut, sletter husholdningen og listene, men bare når appen har advart om det (p_delete). Den første husholdningen kan ikke slettes på denne måten.
create or replace function public.leave_household(p_delete boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare v_id text := public.my_household(); v_keep boolean;
begin
  select can_invite into v_keep from public.households where id = v_id for update;
  if not found then return; end if;
  delete from public.household_members where user_id = auth.uid();
  if not exists (select 1 from public.household_members where household_id = v_id) then
    if v_keep then raise exception 'Du er den eneste i denne husholdningen, og den kan ikke slettes fra appen.'; end if;
    if not coalesce(p_delete, false) then raise exception 'Du er nå den eneste her. Forlater du husholdningen, slettes alle listene.'; end if;
    delete from public.households where id = v_id;
  end if;
end $$;

revoke all on function public.use_invite(text, text) from public, anon, authenticated;
revoke all on function public.my_household(), public.is_member(), public.household_info(), public.join_household(text),
  public.create_household(text, text, jsonb), public.create_invite(text), public.rename_household(text), public.leave_household(boolean) from public, anon;
grant execute on function public.my_household(), public.is_member(), public.household_info(), public.join_household(text),
  public.create_household(text, text, jsonb), public.create_invite(text), public.rename_household(text), public.leave_household(boolean) to authenticated;

notify pgrst, 'reload schema';
commit;

-- Kontroll: alle som skal ha tilgang til listene dine, bør stå med «Har tilgang».
select m.email as "E-post",
  case when hm.user_id is not null then 'Har tilgang' else 'Ingen bekreftet bruker. Trenger invitasjon fra appen' end as "Status"
from public.members m
left join auth.users u on lower(u.email) = lower(m.email)
left join public.household_members hm on hm.user_id = u.id and hm.household_id = 'hjem'
order by 1;
