-- «نسيت كلمة المرور» — Physics Tube (24 ديسمبر 2026)
-- الطالب الذي نسي كلمة مروره يرسل طلباً من نافذة الدخول (اسم المستخدم فقط)، فيظهر في لوحة المعلم،
-- والمعلم يعطيه كلمة مرور مؤقتة بضغطة زر. بعد أن يدخل بها يطلب منه التطبيق اختيار كلمة مرور خاصة به.
-- الصق الملف كاملاً في Supabase → SQL Editor ثم اضغط Run. يعتمد على public.is_admin() من supabase-setup.sql.

-- طلبات الطلاب: طلب واحد مفتوح لكل طالب، ويُحذف عندما يعالجه المعلم أو يتجاهله
create table if not exists public.pw_requests (
  user_id uuid primary key references auth.users on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),
  times integer not null default 1
);
alter table public.pw_requests enable row level security;
-- لا أحد يقرأ الجدول أو يكتب فيه مباشرة: فقط عبر الدوال أدناه
revoke all on public.pw_requests from anon, authenticated;

-- الطالب (بدون تسجيل دخول) يطلب كلمة مرور جديدة باسم المستخدم
-- النتيجة: ok | none (لا يوجد حساب بهذا الاسم) | bad (اسم غير صالح) | busy (طلبات كثيرة الآن)
create or replace function public.request_pw_reset(p_username text) returns text
language plpgsql security definer set search_path = public as $$
declare
  uname text := lower(trim(coalesce(p_username, '')));
  uid uuid;
begin
  if uname !~ '^[a-z0-9_.]{3,20}$' then return 'bad'; end if;
  if (select count(*) from public.pw_requests where created_at > now() - interval '1 hour') >= 60 then return 'busy'; end if;
  select id into uid from auth.users where email = uname || '@student.physics-tube.com';
  if uid is null then return 'none'; end if;
  insert into public.pw_requests (user_id, username) values (uid, uname)
  on conflict (user_id) do update set created_at = now(), times = public.pw_requests.times + 1;
  return 'ok';
end $$;
revoke all on function public.request_pw_reset(text) from public;
grant execute on function public.request_pw_reset(text) to anon, authenticated;

-- المعلم: قائمة الطلبات المفتوحة مع اسم الطالب وجواله وصفه
create or replace function public.admin_pw_requests()
returns table (user_id uuid, username text, full_name text, phone text, grade text, created_at timestamptz, times integer)
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'not allowed' using errcode = '42501'; end if;
  return query
    select r.user_id, r.username, coalesce(p.full_name, ''), coalesce(p.phone, ''), coalesce(p.grade, ''), r.created_at, r.times
    from public.pw_requests r left join public.profiles p on p.id = r.user_id
    order by r.created_at desc limit 200;
end $$;
revoke all on function public.admin_pw_requests() from public, anon;
grant execute on function public.admin_pw_requests() to authenticated;

-- المعلم: كلمة مرور مؤقتة لطالب (حسابات الطلاب فقط، وليس حساب المعلم). تُحفظ مشفّرة كما يحفظها Supabase،
-- ويُعلَّم الحساب temp_pw حتى يطلب التطبيق من الطالب اختيار كلمة مرور خاصة به بعد الدخول.
create or replace function public.admin_set_password(p_user uuid, p_pass text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'not allowed' using errcode = '42501'; end if;
  if length(coalesce(p_pass, '')) < 6 or length(p_pass) > 72 then raise exception 'bad password length'; end if;
  update auth.users
     set encrypted_password = extensions.crypt(p_pass, extensions.gen_salt('bf', 10)),
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"temp_pw": true}'::jsonb,
         updated_at = now()
   where id = p_user and email like '%@student.physics-tube.com';
  if not found then raise exception 'not a student account'; end if;
  delete from public.pw_requests where user_id = p_user;
  return true;
end $$;
revoke all on function public.admin_set_password(uuid, text) from public, anon;
grant execute on function public.admin_set_password(uuid, text) to authenticated;

-- المعلم: تجاهل طلب
create or replace function public.admin_pw_dismiss(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.pw_requests where user_id = p_user;
end $$;
revoke all on function public.admin_pw_dismiss(uuid) from public, anon;
grant execute on function public.admin_pw_dismiss(uuid) to authenticated;
