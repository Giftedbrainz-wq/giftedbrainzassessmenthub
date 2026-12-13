create table if not exists public.gb_academy_student_subject_restrictions (
  student_id uuid primary key references public.gb_students(id) on delete cascade,
  restricted boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.gb_academy_student_subject_allowlist (
  student_id uuid not null references public.gb_students(id) on delete cascade,
  course_id uuid not null references public.gb_academy_courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (student_id, course_id)
);
create index if not exists gb_academy_student_subject_allowlist_course_idx
  on public.gb_academy_student_subject_allowlist(course_id, student_id);
alter table public.gb_academy_student_subject_restrictions enable row level security;
alter table public.gb_academy_student_subject_allowlist enable row level security;
revoke all on public.gb_academy_student_subject_restrictions from public, anon, authenticated;
revoke all on public.gb_academy_student_subject_allowlist from public, anon, authenticated;
create or replace function public.gb_admin_set_student_academy_subject_access(
  p_student_id uuid,
  p_restricted boolean,
  p_course_ids uuid[] default '{}'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_course_ids uuid[];
  v_valid_count integer;
begin
  if p_student_id is null or not exists (select 1 from public.gb_students s where s.id = p_student_id) then
    raise exception 'Student account not found.';
  end if;
  if coalesce(p_restricted, false) then
    select coalesce(array_agg(distinct selected.course_id), '{}'::uuid[])
      into v_course_ids
    from unnest(coalesce(p_course_ids, '{}'::uuid[])) as selected(course_id)
    where selected.course_id is not null;
    select count(*) into v_valid_count from public.gb_academy_courses c
      where c.id = any(v_course_ids) and c.status = 'published';
    if v_valid_count <> cardinality(v_course_ids) then
      raise exception 'One or more selected subjects are unavailable. Refresh the Academy subject list and try again.';
    end if;
    insert into public.gb_academy_student_subject_restrictions(student_id,restricted,updated_at)
      values(p_student_id,true,now())
      on conflict(student_id) do update set restricted=true,updated_at=now();
    delete from public.gb_academy_student_subject_allowlist where student_id=p_student_id;
    insert into public.gb_academy_student_subject_allowlist(student_id,course_id)
      select p_student_id,chosen.course_id from unnest(v_course_ids) as chosen(course_id);
  else
    delete from public.gb_academy_student_subject_allowlist where student_id=p_student_id;
    delete from public.gb_academy_student_subject_restrictions where student_id=p_student_id;
    v_course_ids := '{}'::uuid[];
  end if;
  return jsonb_build_object('studentId',p_student_id,'restricted',coalesce(p_restricted,false),'courseIds',to_jsonb(coalesce(v_course_ids,'{}'::uuid[])));
end;
$function$;
revoke all on function public.gb_admin_set_student_academy_subject_access(uuid,boolean,uuid[]) from public,anon,authenticated;
grant execute on function public.gb_admin_set_student_academy_subject_access(uuid,boolean,uuid[]) to service_role;
notify pgrst, 'reload schema';
