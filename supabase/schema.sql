-- OpenController site: anonymous analytics and the /admin login.
-- Run in the Supabase SQL editor (project opencontroller-site). Safe to run again.
-- Only the server's secret key (service_role) can read or write any of this: RLS is on with no
-- policies, and anon/authenticated have no grants.
--
-- Privacy: no IP, no cookie id, no full URL of the referrer is stored. Location stops at the city. `visitor` is a hash of
-- (a salt for the day, IP, user agent) computed on the server; the salt is deleted the next day,
-- so a hash can't be linked across days or back to anyone.

create table if not exists public.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  visitor text not null,
  type text not null,          -- view, leave, click, search, test, funnel, app_report
  name text,
  label text,
  path text,
  lang text,
  source text,                 -- google, chatgpt, reddit, direct...
  ref_host text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  country text,
  device text,
  os text,
  browser text,
  value double precision,
  props jsonb
);
-- Vercel's city guess for the IP and its center rounded to 0.1° (about 10 km), for the map.
alter table public.events add column if not exists city text;
alter table public.events add column if not exists lat real;
alter table public.events add column if not exists lon real;
create index if not exists events_at on public.events (at);
create index if not exists events_type_at on public.events (type, at);
create index if not exists events_visitor_at on public.events (visitor, at);

create table if not exists public.salts (
  day date primary key,
  salt text not null
);

-- Search engines and AI assistants reading the pages, from proxy.ts.
create table if not exists public.bot_hits (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  bot text not null,
  path text not null
);
create index if not exists bot_hits_at on public.bot_hits (at);

create table if not exists public.admin_credentials (
  id text primary key,
  public_key text not null,
  counter bigint not null default 0,
  transports text[] not null default '{}',
  name text,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create table if not exists public.admin_sessions (
  token_hash text primary key,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_challenges (
  id text primary key,
  challenge text not null,
  kind text not null,
  expires_at timestamptz not null
);

create table if not exists public.admin_attempts (
  id bigint generated always as identity primary key,
  key text not null,
  at timestamptz not null default now()
);
create index if not exists admin_attempts_key_at on public.admin_attempts (key, at);

alter table public.events enable row level security;
alter table public.salts enable row level security;
alter table public.bot_hits enable row level security;
alter table public.admin_credentials enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.admin_challenges enable row level security;
alter table public.admin_attempts enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Today's salt, made on the first event of the day. Making it also clears yesterday's salt and
-- whatever is past its keep date.
create or replace function public.day_salt() returns text
language plpgsql security invoker set search_path = public, extensions as $$
declare s text;
begin
  select salt into s from salts where day = current_date;
  if s is not null then return s; end if;
  insert into salts (day, salt) values (current_date, encode(gen_random_bytes(32), 'hex')) on conflict (day) do nothing;
  delete from salts where day < current_date;
  delete from events where at < now() - interval '400 days';
  delete from bot_hits where at < now() - interval '400 days';
  delete from admin_sessions where expires_at < now();
  delete from admin_challenges where expires_at < now();
  delete from admin_attempts where at < now() - interval '1 day';
  select salt into s from salts where day = current_date;
  return s;
end $$;

-- Everything the dashboard shows for a period, in one call. `visitor` changes every day, so
-- visitors over several days are the sum of each day's. The period before is admin_compare, the
-- "now" strip admin_live.
create or replace function public.admin_stats(p_from timestamptz, p_to timestamptz, p_tz text default 'America/Sao_Paulo')
returns jsonb language sql stable security invoker set search_path = public as $$
with e as (select * from events where at >= p_from and at < p_to),
v as (select * from e where type = 'view'),
entries as (
  select distinct on (visitor) visitor, source, ref_host, utm_source, utm_medium, utm_campaign, path, country, device, os, browser, lang
  from v order by visitor, at
),
dl as (select distinct visitor from e where type = 'click' and name = 'download'),
tst as (select distinct visitor from e where type = 'test'),
-- One dot per city (or per country, for views from before cities were kept or without one).
places as (
  select v.country, v.city, avg(v.lat) as lat, avg(v.lon) as lon, count(distinct v.visitor) as visitors,
    count(distinct dl.visitor) as downloaders, max(v.at) as last
  from v left join dl using (visitor) where v.country is not null group by 1, 2
),
leaving as (
  select path, avg(value) as secs, avg((props->>'scroll')::numeric) as scroll
  from e where type = 'leave' group by path
),
-- Up to 8 days the timeline is hourly, beyond that daily; empty buckets stay in as zeros.
unit as (select case when p_to - p_from <= interval '8 days' then 'hour' else 'day' end as u),
buckets as (
  select g as b from unit, generate_series(date_trunc(unit.u, p_from at time zone p_tz), date_trunc(unit.u, p_to at time zone p_tz), ('1 ' || unit.u)::interval) g
),
tl as (
  select date_trunc(unit.u, at at time zone p_tz) as b,
    count(distinct visitor) filter (where type = 'view') as visitors,
    count(*) filter (where type = 'view') as views,
    count(*) filter (where type = 'click' and name = 'download') as downloads
  from e, unit group by 1
)
select jsonb_build_object(
  'totals', (select jsonb_build_object(
      'visitors', count(distinct visitor) filter (where type = 'view'),
      'views', count(*) filter (where type = 'view'),
      'downloads', count(*) filter (where type = 'click' and name = 'download'),
      'downloaders', count(distinct visitor) filter (where type = 'click' and name = 'download'),
      'testers', count(distinct visitor) filter (where type = 'test'),
      'searches', count(*) filter (where type = 'search'),
      'appReports', count(*) filter (where type = 'app_report')
    ) from e),
  'unit', (select u from unit),
  'timeline', (select coalesce(jsonb_agg(jsonb_build_object(
        't', to_char(bk.b, 'YYYY-MM-DD"T"HH24:MI'),
        'visitors', coalesce(tl.visitors, 0), 'views', coalesce(tl.views, 0), 'downloads', coalesce(tl.downloads, 0)
      ) order by bk.b), '[]'::jsonb)
      from buckets bk left join tl on tl.b = bk.b),
  'hours', (select jsonb_agg(jsonb_build_object('h', h, 'visitors', coalesce(x.visitors, 0), 'views', coalesce(x.views, 0)) order by h)
      from generate_series(0, 23) h left join (
        select extract(hour from at at time zone p_tz)::int as h, count(distinct visitor) as visitors, count(*) as views
        from v group by 1) x using (h)),
  'recent', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select to_char(at at time zone p_tz, 'YYYY-MM-DD"T"HH24:MI') as at, path, coalesce(source, 'direct') as source,
        ref_host, utm_campaign as campaign, country, city, device
      from v order by v.at desc limit 60) s),
  'places', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select country, city, round(lat::numeric, 1) as lat, round(lon::numeric, 1) as lon, visitors, downloaders,
        floor(extract(epoch from now() - last) / 60)::int as mins
      from places order by visitors desc limit 600) s),
  'sources', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select coalesce(en.source, 'direct') as source, count(*) as visitors,
        count(dl.visitor) as downloaders, count(tst.visitor) as testers
      from entries en left join dl using (visitor) left join tst using (visitor)
      group by 1 order by 2 desc limit 40) s),
  'referrers', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select en.ref_host as host, count(*) as visitors, count(dl.visitor) as downloaders
      from entries en left join dl using (visitor)
      where en.ref_host is not null group by 1 order by 2 desc limit 40) s),
  'campaigns', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select en.utm_source as source, en.utm_medium as medium, en.utm_campaign as campaign,
        count(*) as visitors, count(dl.visitor) as downloaders
      from entries en left join dl using (visitor)
      where en.utm_source is not null group by 1, 2, 3 order by 4 desc limit 40) s),
  'landing', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select en.path, count(*) as visitors, count(dl.visitor) as downloaders
      from entries en left join dl using (visitor) group by 1 order by 2 desc limit 30) s),
  'pages', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select v.path, count(*) as views, count(distinct v.visitor) as visitors,
        round(max(l.secs)::numeric, 0) as secs, round(max(l.scroll)::numeric, 0) as scroll
      from v left join leaving l using (path) group by 1 order by 2 desc limit 60) s),
  'clicks', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select name, label, count(*) as n, count(distinct visitor) as visitors
      from e where type = 'click' group by 1, 2 order by 3 desc limit 80) s),
  'searches', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select name, lower(label) as query, count(*) as n, count(*) filter (where value = 0) as empty
      from e where type = 'search' group by 1, 2 order by 3 desc limit 80) s),
  'tests', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select name, label, count(distinct visitor) as visitors
      from e where type = 'test' group by 1, 2 order by 3 desc limit 60) s),
  'funnels', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select name, label, count(*) as n, count(distinct visitor) as visitors
      from e where type = 'funnel' group by 1, 2) s),
  'appReports', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select coalesce(label, '?') as version, name as system, count(*) as n
      from e where type = 'app_report' group by 1, 2 order by 3 desc) s),
  'countries', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select coalesce(en.country, '?') as key, count(*) as visitors, count(dl.visitor) as downloaders,
        floor(extract(epoch from now() - max(lv.last)) / 60)::int as mins
      from entries en left join dl using (visitor)
        left join (select visitor, max(at) as last from v group by 1) lv using (visitor)
      group by 1 order by 3 desc, 2 desc limit 250) s),
  'systems', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select coalesce(os, '?') as key, count(*) as visitors from entries group by 1 order by 2 desc) s),
  'devices', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select coalesce(device, '?') as key, count(*) as visitors from entries group by 1 order by 2 desc) s),
  'browsers', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select coalesce(browser, '?') as key, count(*) as visitors from entries group by 1 order by 2 desc) s),
  'langs', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select coalesce(lang, '?') as key, count(*) as visitors from entries group by 1 order by 2 desc) s),
  'bots', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select bot, count(*) as hits, count(distinct path) as pages, to_char(max(at) at time zone p_tz, 'YYYY-MM-DD"T"HH24:MI') as last
      from bot_hits where at >= p_from and at < p_to group by 1 order by 2 desc) s),
  'botPages', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select bot, path, count(*) as hits
      from bot_hits where at >= p_from and at < p_to group by 1, 2 order by 3 desc limit 60) s)
);
$$;

-- The period before the one picked, for the trends and signals: only what the dashboard compares.
create or replace function public.admin_compare(p_from timestamptz, p_to timestamptz)
returns jsonb language sql stable security invoker set search_path = public as $$
with e as (select * from events where at >= p_from and at < p_to),
entries as (
  select distinct on (visitor) visitor, source, country
  from e where type = 'view' order by visitor, at
)
select jsonb_build_object(
  'totals', (select jsonb_build_object(
      'visitors', count(distinct visitor) filter (where type = 'view'),
      'downloaders', count(distinct visitor) filter (where type = 'click' and name = 'download'),
      'testers', count(distinct visitor) filter (where type = 'test'),
      'searches', count(*) filter (where type = 'search'),
      'appReports', count(*) filter (where type = 'app_report')
    ) from e),
  'sources', (select coalesce(jsonb_agg(s), '[]'::jsonb) from (
      select coalesce(source, 'direct') as source, count(*) as visitors
      from entries group by 1 order by 2 desc limit 40) s),
  'countries', (select coalesce(jsonb_agg(distinct country), '[]'::jsonb) from entries where country is not null)
);
$$;

-- The "now" strip: the last two days whatever the period, fetched again every minute.
create or replace function public.admin_live(p_tz text default 'America/Sao_Paulo')
returns jsonb language sql stable security invoker set search_path = public as $$
select jsonb_build_object(
  'now5', count(distinct visitor) filter (where type = 'view' and at >= now() - interval '5 minutes'),
  'now30', count(distinct visitor) filter (where type = 'view' and at >= now() - interval '30 minutes'),
  'hour', count(distinct visitor) filter (where type = 'view' and at >= now() - interval '1 hour'),
  'today', count(distinct visitor) filter (where type = 'view' and at >= (date_trunc('day', now() at time zone p_tz) at time zone p_tz)),
  'yesterday', count(distinct visitor) filter (where type = 'view' and at >= (date_trunc('day', now() at time zone p_tz) at time zone p_tz) - interval '1 day'
    and at < now() - interval '1 day'),
  'downloadsToday', count(*) filter (where type = 'click' and name = 'download' and at >= (date_trunc('day', now() at time zone p_tz) at time zone p_tz)),
  'lastView', floor(extract(epoch from now() - max(at) filter (where type = 'view')) / 60)::int,
  'lastDownload', floor(extract(epoch from now() - max(at) filter (where type = 'click' and name = 'download')) / 60)::int
) from events where type in ('view', 'click') and at >= now() - interval '2 days';
$$;

revoke execute on function public.day_salt() from public, anon, authenticated;
revoke execute on function public.admin_stats(timestamptz, timestamptz, text) from public, anon, authenticated;
revoke execute on function public.admin_compare(timestamptz, timestamptz) from public, anon, authenticated;
revoke execute on function public.admin_live(text) from public, anon, authenticated;
grant execute on function public.day_salt() to service_role;
grant execute on function public.admin_stats(timestamptz, timestamptz, text) to service_role;
grant execute on function public.admin_compare(timestamptz, timestamptz) to service_role;
grant execute on function public.admin_live(text) to service_role;
