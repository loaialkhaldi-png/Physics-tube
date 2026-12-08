-- لوحة المتصدرين الأسبوعية — Physics Tube
-- الصق الملف كاملاً في Supabase → SQL Editor ثم اضغط Run (مرة واحدة فقط).
-- يحتاج أن تكون قد شغّلت قبله: supabase-teacher.sql (جدول إجابات بنك الأسئلة).
-- النقاط: كل إجابة صحيحة في بنك الأسئلة = نقطة، والسؤال الواحد يُحسب مرتين بحد أقصى في الأسبوع.
-- ونماذج اختبارات الفاينال التجريبية: كل نموذج يسلّمه الطالب = نقاط بقدر درجته من 54 في «اختبار بالوقت»،
-- ونصفها في «التدريب» (لأن الإجابات تظهر فيه)، وتُحسب أفضل محاولة لكل نموذج في الأسبوع.
-- و«جهّزني للفاينال»: كل إجابة صحيحة = نقطة، والسؤال الواحد يُحسب مرتين بحد أقصى في الأسبوع (مثل البنك).
-- و«ادعُ صديقك»: كل صديق يسجّل من رابط دعوة الطالب = 20 نقطة للاثنين في أسبوع التسجيل (حتى 10 أصدقاء في الأسبوع)؛
-- الصديق يأخذها فوراً، والداعي يأخذها بعد أن يبدأ صديقه فعلاً (5 إجابات أو نموذج فاينال) حتى لا تُصنع حسابات وهمية.
-- الأسبوع يبدأ يوم الأحد 12 منتصف الليل بتوقيت الكويت. تظهر للطلاب الأسماء الأولى فقط (مثل: سارة ك.).

-- درجات نماذج اختبارات الفاينال التجريبية (تُرسل عند تسليم النموذج)
create table if not exists public.mock_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  grade text not null,
  model smallint not null check (model between 1 and 20),
  score numeric(4,1) not null check (score between 0 and 54),
  timed boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists mock_scores_time on public.mock_scores (created_at);
create index if not exists mock_scores_user on public.mock_scores (user_id, created_at);
alter table public.mock_scores enable row level security;
drop policy if exists "admin reads mock scores" on public.mock_scores;
create policy "admin reads mock scores" on public.mock_scores
  for select to authenticated using (public.is_admin());

create or replace function public.log_mock(p_model int, p_score numeric, p_timed boolean) returns void
language plpgsql security definer set search_path = public as $$
declare g text;
begin
  if auth.uid() is null or p_model is null or p_score is null then return; end if;
  select grade into g from public.profiles where id = auth.uid();
  if g is null then return; end if;
  -- حد أقصى 30 تسليماً في اليوم لكل طالب
  if (select count(*) from public.mock_scores where user_id = auth.uid() and created_at > now() - interval '1 day') >= 30 then return; end if;
  insert into public.mock_scores (user_id, grade, model, score, timed)
  values (auth.uid(), g, least(greatest(p_model, 1), 20), least(greatest(p_score, 0), 54), coalesce(p_timed, false));
end $$;
revoke execute on function public.log_mock(int, numeric, boolean) from public, anon;
grant execute on function public.log_mock(int, numeric, boolean) to authenticated;

-- إجابات «جهّزني للفاينال» (تُرسل على دفعات)
create table if not exists public.final_answers (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  grade text not null,
  qid text not null,
  ok boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists final_answers_time on public.final_answers (created_at);
create index if not exists final_answers_user on public.final_answers (user_id, created_at);
alter table public.final_answers enable row level security;
drop policy if exists "admin reads final answers" on public.final_answers;
create policy "admin reads final answers" on public.final_answers
  for select to authenticated using (public.is_admin());

create or replace function public.log_final(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare g text;
begin
  if auth.uid() is null or jsonb_typeof(p) <> 'array' then return; end if;
  select grade into g from public.profiles where id = auth.uid();
  if g is null then return; end if;
  insert into public.final_answers (user_id, grade, qid, ok)
  select auth.uid(), g, left(x ->> 'q', 40), coalesce((x ->> 'ok')::boolean, false)
  from (select value x from jsonb_array_elements(p) limit 60) a
  where x ? 'q';
end $$;
revoke execute on function public.log_final(jsonb) from public, anon;
grant execute on function public.log_final(jsonb) to authenticated;

-- دعوات الأصدقاء: من دعا من (الطالب الجديد يُسجَّل مرة واحدة فقط)
create table if not exists public.referrals (
  invitee uuid primary key references auth.users on delete cascade,
  inviter uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists referrals_inviter on public.referrals (inviter, created_at);
alter table public.referrals enable row level security;
drop policy if exists "admin reads referrals" on public.referrals;
create policy "admin reads referrals" on public.referrals
  for select to authenticated using (public.is_admin());

-- يستدعيها الطالب الجديد بعد إنشاء حسابه، باسم مستخدم صديقه الذي دعاه
create or replace function public.claim_ref(p_ref text) returns boolean
language plpgsql security definer set search_path = public as $$
declare inv uuid; mine timestamptz;
begin
  if auth.uid() is null or p_ref is null then return false; end if;
  select created_at into mine from public.profiles where id = auth.uid();
  if mine is null or mine < now() - interval '2 days' then return false; end if;   -- للحسابات الجديدة فقط
  select id into inv from public.profiles where username = lower(trim(p_ref));
  if inv is null or inv = auth.uid() then return false; end if;
  if (select count(*) from public.referrals where inviter = inv and created_at > now() - interval '1 day') >= 20 then return false; end if;
  insert into public.referrals (invitee, inviter) values (auth.uid(), inv) on conflict do nothing;
  return found;
end $$;
revoke execute on function public.claim_ref(text) from public, anon;
grant execute on function public.claim_ref(text) to authenticated;

create or replace function public.leaderboard(p_grade text default null) returns json
language plpgsql security definer set search_path = public as $$
declare
  d date := (now() at time zone 'Asia/Kuwait')::date;
  ws timestamptz := ((d - extract(dow from d)::int)::timestamp) at time zone 'Asia/Kuwait';
  pw timestamptz := ws - interval '7 days';
  g text;
  admin boolean := coalesce(public.is_admin(), false);
  result json;
begin
  if auth.uid() is null then raise exception 'not allowed'; end if;
  -- الطالب يرى صفه فقط؛ المعلم يختار الصف
  if admin then g := coalesce(p_grade, 'g12');
  else select grade into g from public.profiles where id = auth.uid();
    if g is null then raise exception 'not allowed'; end if;
  end if;
  with st as (
    select id, case when admin then full_name
      else split_part(trim(full_name), ' ', 1) || coalesce(' ' || nullif(left(split_part(trim(full_name), ' ', 2), 1), '') || '.', '') end nm
    from public.profiles where grade = g),
  wk as (
    select a.user_id, a.qid, count(*) filter (where a.ok) c, count(*) n, max(a.created_at) t
    from public.answers a join st on st.id = a.user_id
    where a.created_at >= ws and a.qid like g || ':%' group by 1, 2
    union all
    select f.user_id, 'fn:' || f.qid, count(*) filter (where f.ok), count(*), max(f.created_at)
    from public.final_answers f join st on st.id = f.user_id
    where f.created_at >= ws and f.grade = g group by 1, 2),
  bank as (
    select user_id, sum(least(c, 2))::int pts, sum(n)::int answered, max(t) t from wk group by 1),
  mk as (
    select user_id, sum(best)::int pts, count(*)::int models, max(t) t from (
      select m.user_id, m.model, max(round(case when m.timed then m.score else m.score / 2 end)) best, max(m.created_at) t
      from public.mock_scores m join st on st.id = m.user_id
      where m.created_at >= ws and m.grade = g group by 1, 2) x group by 1),
  rf as (
    select user_id, least(count(*), 10)::int * 20 pts, count(*)::int n, max(t) t from (
      select r.inviter user_id, r.created_at t from public.referrals r join st on st.id = r.inviter where r.created_at >= ws
        and ((select count(*) from public.answers a where a.user_id = r.invitee) + (select count(*) from public.final_answers f where f.user_id = r.invitee) >= 5
          or exists (select 1 from public.mock_scores m where m.user_id = r.invitee))
      union all
      select r.invitee, r.created_at from public.referrals r join st on st.id = r.invitee where r.created_at >= ws) x group by 1),
  pts as (
    select user_id, sum(pts)::int pts, sum(answered)::int answered, sum(models)::int models, max(t) t from (
      select user_id, pts, answered, 0 models, t from bank
      union all select user_id, pts, 0, models, t from mk
      union all select user_id, pts, 0, 0, t from rf) u group by 1),
  rk as (
    select p.*, st.nm, rank() over (order by p.pts desc) r from pts p join st on st.id = p.user_id where p.pts > 0),
  pv as (
    select user_id, sum(pts)::int pts from (
      select a.user_id, sum(least(c, 2)) pts from (
        select a.user_id, a.qid, count(*) filter (where a.ok) c from public.answers a join st on st.id = a.user_id
        where a.created_at >= pw and a.created_at < ws and a.qid like g || ':%' group by 1, 2
        union all
        select f.user_id, 'fn:' || f.qid, count(*) filter (where f.ok) from public.final_answers f join st on st.id = f.user_id
        where f.created_at >= pw and f.created_at < ws and f.grade = g group by 1, 2) a group by 1
      union all
      select user_id, sum(best) from (
        select m.user_id, m.model, max(round(case when m.timed then m.score else m.score / 2 end)) best
        from public.mock_scores m join st on st.id = m.user_id
        where m.created_at >= pw and m.created_at < ws and m.grade = g group by 1, 2) y group by 1
      union all
      select user_id, least(count(*), 10) * 20 from (
        select r.inviter user_id from public.referrals r join st on st.id = r.inviter where r.created_at >= pw and r.created_at < ws
        and ((select count(*) from public.answers a where a.user_id = r.invitee) + (select count(*) from public.final_answers f where f.user_id = r.invitee) >= 5
          or exists (select 1 from public.mock_scores m where m.user_id = r.invitee))
        union all
        select r.invitee from public.referrals r join st on st.id = r.invitee where r.created_at >= pw and r.created_at < ws) w group by 1) z
    group by 1 having sum(pts) > 0)
  select json_build_object(
    'grade', g,
    'week_start', ws,
    'week_end', ws + interval '7 days',
    'players', (select count(*) from rk),
    'top', (select coalesce(json_agg(json_build_object('r', r, 'name', nm, 'pts', pts, 'n', answered, 'mk', models, 'me', user_id = auth.uid()) order by r, t), '[]'::json)
            from (select * from rk order by r, t limit 10) x),
    'me', (select json_build_object('r', r, 'pts', pts, 'n', answered, 'mk', models) from rk where user_id = auth.uid()),
    'inv', (select count(*) from public.referrals where inviter = auth.uid()),
    'prev', (select coalesce(json_agg(json_build_object('name', nm, 'pts', pts) order by pts desc), '[]'::json)
             from (select st.nm, pv.pts from pv join st on st.id = pv.user_id order by pv.pts desc limit 3) y)
  ) into result;
  return result;
end $$;

revoke execute on function public.leaderboard(text) from public, anon;
grant execute on function public.leaderboard(text) to authenticated;
