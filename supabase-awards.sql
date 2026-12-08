-- شهادات التقدير داخل التطبيق — Physics Tube
-- الصق الملف كاملاً في Supabase → SQL Editor ثم اضغط Run (مرة واحدة فقط).
-- يحتاج أن تكون قد شغّلت قبله: supabase-setup.sql و supabase-students.sql.
-- المعلم يرسل الشهادة من لوحته، فتظهر للطالب داخل التطبيق. الطالب يرى شهاداته فقط.

create table if not exists public.awards (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  title text not null check (char_length(title) <= 40),
  reason text not null check (char_length(reason) <= 120),
  sign text check (char_length(sign) <= 40),
  badge text check (char_length(badge) <= 12),
  created_at timestamptz not null default now(),
  seen_at timestamptz
);
create index if not exists awards_user on public.awards (user_id, created_at desc);
alter table public.awards enable row level security;

drop policy if exists "read own awards" on public.awards;
create policy "read own awards" on public.awards
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "admin sends awards" on public.awards;
create policy "admin sends awards" on public.awards
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admin deletes awards" on public.awards;
create policy "admin deletes awards" on public.awards
  for delete to authenticated using (public.is_admin());

-- الطالب يعلّم شهادته أنه رآها (لا يستطيع تغيير أي شيء آخر)
create or replace function public.award_seen(p_id bigint) returns void
language sql security definer set search_path = public as $$
  update public.awards set seen_at = now() where id = p_id and user_id = auth.uid() and seen_at is null;
$$;
revoke execute on function public.award_seen(bigint) from public, anon;
grant execute on function public.award_seen(bigint) to authenticated;
