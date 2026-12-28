-- A plan is one moment. A read-back is what someone else thinks that moment is.
create table public.plans (
  id         text primary key check (id ~ '^[A-Za-z0-9_-]{12}$'),
  title      text not null check (char_length(title) between 1 and 120),
  said       text not null default '' check (char_length(said) <= 160),
  host       text not null check (char_length(host) between 1 and 40),
  clock      text not null check (clock in ('ethiopian', 'international')),
  starts_at  timestamptz not null,
  created_at timestamptz not null default now()
);
create index plans_starts_idx on public.plans (starts_at);

create table public.readbacks (
  id         bigint generated always as identity primary key,
  plan_id    text not null references public.plans (id) on delete cascade,
  guest      text not null check (char_length(guest) between 1 and 40),
  means_at   timestamptz not null,
  agreed     boolean not null,
  tries      int not null default 1,
  updated_at timestamptz not null default now(),
  unique (plan_id, guest)
);

-- Nobody reaches the tables with the public key: the link is the only way in,
-- and only the server may follow it. RLS on, no policies, no grants.
alter table public.plans enable row level security;
alter table public.readbacks enable row level security;
revoke all on public.plans, public.readbacks from public;

create function public.read_plan(p_id text) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'title', p.title, 'said', p.said, 'host', p.host,
    'clock', p.clock, 'startsAt', p.starts_at,
    'readbacks', coalesce((select jsonb_agg(jsonb_build_object('guest', r.guest, 'meansAt', r.means_at,
      'agreed', r.agreed, 'tries', r.tries) order by r.updated_at) from public.readbacks r where r.plan_id = p.id), '[]'::jsonb))
  from public.plans p where p.id = p_id;
$$;

create function public.make_plan(p_id text, p_title text, p_said text, p_host text, p_clock text, p_starts_at timestamptz) returns jsonb
language plpgsql set search_path = '' as $$
begin
  if p_starts_at < now() - interval '1 day' or p_starts_at > now() + interval '2 years' then
    raise exception 'date_out_of_range';
  end if;
  delete from public.plans where starts_at < now() - interval '30 days'; -- old plans do not linger
  insert into public.plans (id, title, said, host, clock, starts_at) values (p_id, p_title, p_said, p_host, p_clock, p_starts_at);
  return public.read_plan(p_id);
end $$;

-- The database, not the page, decides whether two people mean the same moment.
create function public.read_back(p_id text, p_guest text, p_means_at timestamptz) returns jsonb
language plpgsql set search_path = '' as $$
declare plan public.plans; ok boolean;
begin
  select * into plan from public.plans where id = p_id for update;
  if not found then return null; end if;
  if not exists (select 1 from public.readbacks where plan_id = p_id and guest = p_guest)
     and (select count(*) from public.readbacks where plan_id = p_id) >= 20 then
    raise exception 'plan_full';
  end if;
  ok := abs(extract(epoch from p_means_at - plan.starts_at)) <= 900;
  insert into public.readbacks (plan_id, guest, means_at, agreed) values (p_id, p_guest, p_means_at, ok)
  on conflict (plan_id, guest) do update set means_at = excluded.means_at, agreed = excluded.agreed,
    tries = public.readbacks.tries + 1, updated_at = now();
  return public.read_plan(p_id);
end $$;

revoke all on function public.read_plan(text), public.make_plan(text, text, text, text, text, timestamptz),
  public.read_back(text, text, timestamptz) from public, anon, authenticated;
grant select, insert, update, delete on public.plans, public.readbacks to service_role;
grant execute on function public.read_plan(text), public.make_plan(text, text, text, text, text, timestamptz),
  public.read_back(text, text, timestamptz) to service_role;
