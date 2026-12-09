-- ExitFlow v2 schema: five-office clearance, holds, certificates, jobs and portfolios.
-- Additive: it does not touch the older tables (profiles, clearance_records, ...).

-- ---------------------------------------------------------------- tables

create table if not exists public.offices (
  key text primary key check (key in ('finance','registry','affairs','library','alumni')),
  name text not null,
  short_name text not null,
  email text not null,
  location text not null default '',
  officer_name text not null default '',
  officer_title text not null default '',
  sort int not null
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  index_number text not null unique check (index_number ~ '^[0-9]{12}$'),
  full_name text not null,
  email text not null unique,
  phone text,
  programme text not null,
  academic_standing text not null default '',
  gpa numeric(3,2) not null default 0,
  class_of text not null default 'Class of 2025',
  opened_at timestamptz not null default now(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.staff_members (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('officer','coordinator')),
  office_key text references public.offices(key),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (role = 'coordinator' or office_key is not null)
);

create table if not exists public.desk_clearances (
  student_id uuid not null references public.students(id) on delete cascade,
  office_key text not null references public.offices(key),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  remarks text,
  decided_by text,
  cleared_at timestamptz,
  held_at timestamptz,
  items jsonb not null default '[]'::jsonb,
  submission jsonb,
  updated_at timestamptz not null default now(),
  primary key (student_id, office_key)
);

create table if not exists public.clearance_messages (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  office_key text not null references public.offices(key),
  sender text not null check (sender in ('office','student')),
  sender_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists clearance_messages_student_idx on public.clearance_messages (student_id, office_key, created_at);

create table if not exists public.certificates (
  student_id uuid primary key references public.students(id) on delete cascade,
  code text not null unique,
  issued_at timestamptz not null default now()
);

create table if not exists public.certificate_checks (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  org text not null default 'Unnamed visitor',
  checked_at timestamptz not null default now()
);
create index if not exists certificate_checks_code_idx on public.certificate_checks (code, checked_at desc);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  location text not null default 'Accra',
  job_type text not null default 'Full-Time',
  salary_min int not null default 0,
  salary_max int not null default 0,
  required_skills text[] not null default '{}',
  description text not null default '',
  status text not null default 'live' check (status in ('live','draft','closed')),
  closes_at date,
  posted_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  student_id uuid not null references public.students(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  stage text not null default 'applied' check (stage in ('applied','shortlisted','interview','offer')),
  applied_at timestamptz not null default now(),
  primary key (student_id, job_id)
);

create table if not exists public.portfolios (
  student_id uuid primary key references public.students(id) on delete cascade,
  headline text not null default '',
  bio text not null default '',
  skills text[] not null default '{}',
  github text not null default '',
  linkedin text not null default '',
  cv_name text,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  title text not null,
  description text not null default '',
  technologies text[] not null default '{}',
  github_url text,
  live_url text,
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------- helpers

create or replace function public.current_student_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.students where auth_user_id = auth.uid()
$$;

create or replace function public.current_office() returns text
language sql stable security definer set search_path = public as $$
  select office_key from public.staff_members where auth_user_id = auth.uid() and role = 'officer'
$$;

create or replace function public.is_coordinator() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_members where auth_user_id = auth.uid() and role = 'coordinator')
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_members where auth_user_id = auth.uid())
$$;

-- Every new student gets one pending record per office.
create or replace function public.seed_desk_clearances() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.desk_clearances (student_id, office_key)
  select new.id, key from public.offices
  on conflict do nothing;
  insert into public.portfolios (student_id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists students_seed_desks on public.students;
create trigger students_seed_desks after insert on public.students
  for each row execute function public.seed_desk_clearances();

-- Issue a certificate the moment the fifth office clears a student.
create or replace function public.issue_certificate_if_cleared() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_year text;
  v_code text;
begin
  if (select count(*) from public.desk_clearances where student_id = new.student_id and status = 'approved')
     = (select count(*) from public.offices) then
    select coalesce(substring(class_of from '[0-9]{4}'), to_char(now(), 'YYYY')) into v_year
      from public.students where id = new.student_id;
    v_code := 'EXF-' || v_year || '-' ||
      upper(translate(substr(md5(random()::text), 1, 4), '01', 'XY')) || '-' ||
      upper(translate(substr(md5(random()::text), 1, 4), '01', 'XY'));
    insert into public.certificates (student_id, code) values (new.student_id, v_code)
      on conflict (student_id) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists desk_clearances_issue_cert on public.desk_clearances;
create trigger desk_clearances_issue_cert after insert or update of status on public.desk_clearances
  for each row when (new.status = 'approved') execute function public.issue_certificate_if_cleared();

-- Link a new auth account to its student or staff row by email.
create or replace function public.link_auth_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.students set auth_user_id = new.id where lower(email) = lower(new.email) and auth_user_id is null;
  update public.staff_members set auth_user_id = new.id where lower(email) = lower(new.email) and auth_user_id is null;
  return new;
end $$;
drop trigger if exists on_auth_user_created_exitflow on auth.users;
create trigger on_auth_user_created_exitflow after insert on auth.users
  for each row execute function public.link_auth_user();

-- ------------------------------------------------------------------ RPCs

-- Student ID -> email, so students can sign in with their ID.
create or replace function public.login_email(identifier text) returns text
language sql stable security definer set search_path = public as $$
  select email from public.students where index_number = trim(identifier)
  union all
  select email from public.staff_members where lower(email) = lower(trim(identifier))
  union all
  select email from public.students where lower(email) = lower(trim(identifier))
  limit 1
$$;

-- A student answers a hold with proof and/or a message.
create or replace function public.submit_hold_response(p_office text, p_kind text, p_file_name text, p_file_size int, p_message text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_student uuid := public.current_student_id();
  v_name text;
begin
  if v_student is null then raise exception 'Not signed in as a student'; end if;
  update public.desk_clearances
     set submission = jsonb_build_object('kind', p_kind, 'fileName', p_file_name, 'fileSize', p_file_size, 'message', p_message, 'at', now()),
         updated_at = now()
   where student_id = v_student and office_key = p_office and status = 'rejected';
  if not found then raise exception 'There is no hold from this office'; end if;
  select full_name into v_name from public.students where id = v_student;
  if coalesce(trim(p_message), '') <> '' or p_file_name is not null then
    insert into public.clearance_messages (student_id, office_key, sender, sender_name, body)
    values (v_student, p_office, 'student', v_name, coalesce(nullif(trim(p_message), ''), 'Sent ' || p_file_name));
  end if;
end $$;

-- Public certificate check for employers. Logs the check and returns the record.
create or replace function public.verify_certificate(p_code text, p_org text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_cert public.certificates;
  v_student public.students;
begin
  select * into v_cert from public.certificates where code = upper(trim(p_code));
  if not found then return null; end if;
  select * into v_student from public.students where id = v_cert.student_id;
  insert into public.certificate_checks (code, org) values (v_cert.code, coalesce(nullif(trim(p_org), ''), 'Unnamed visitor'));
  return jsonb_build_object(
    'code', v_cert.code,
    'issuedAt', v_cert.issued_at,
    'student', jsonb_build_object(
      'id', v_student.id, 'indexNumber', v_student.index_number, 'fullName', v_student.full_name,
      'programme', v_student.programme, 'academicStanding', v_student.academic_standing, 'classOf', v_student.class_of),
    'stamps', (select jsonb_agg(jsonb_build_object('office', d.office_key, 'by', d.decided_by, 'at', d.cleared_at) order by o.sort)
               from public.desk_clearances d join public.offices o on o.key = d.office_key
              where d.student_id = v_student.id)
  );
end $$;

grant execute on function public.login_email(text) to anon, authenticated;
grant execute on function public.verify_certificate(text, text) to anon, authenticated;
grant execute on function public.submit_hold_response(text, text, text, int, text) to authenticated;
revoke execute on function public.submit_hold_response(text, text, text, int, text) from anon;

-- ---------------------------------------------------------- row security

alter table public.offices enable row level security;
alter table public.students enable row level security;
alter table public.staff_members enable row level security;
alter table public.desk_clearances enable row level security;
alter table public.clearance_messages enable row level security;
alter table public.certificates enable row level security;
alter table public.certificate_checks enable row level security;
alter table public.jobs enable row level security;
alter table public.job_applications enable row level security;
alter table public.portfolios enable row level security;
alter table public.portfolio_projects enable row level security;

create policy "offices readable by everyone" on public.offices for select using (true);
create policy "coordinator manages offices" on public.offices for all to authenticated using (public.is_coordinator()) with check (public.is_coordinator());

create policy "student reads self, staff read all" on public.students for select to authenticated
  using (id = public.current_student_id() or public.is_staff());
create policy "coordinator adds students" on public.students for insert to authenticated with check (public.is_coordinator());
create policy "coordinator edits students" on public.students for update to authenticated using (public.is_coordinator());

create policy "staff read staff" on public.staff_members for select to authenticated using (public.is_staff() or auth_user_id = auth.uid());
create policy "coordinator manages staff" on public.staff_members for all to authenticated using (public.is_coordinator()) with check (public.is_coordinator());

create policy "student reads own records, staff read all" on public.desk_clearances for select to authenticated
  using (student_id = public.current_student_id() or public.is_staff());
create policy "office decides its own desk" on public.desk_clearances for update to authenticated
  using (office_key = public.current_office() or public.is_coordinator())
  with check (office_key = public.current_office() or public.is_coordinator());

create policy "student and staff read messages" on public.clearance_messages for select to authenticated
  using (student_id = public.current_student_id() or public.is_staff());
create policy "office writes to its own threads" on public.clearance_messages for insert to authenticated
  with check (sender = 'office' and (office_key = public.current_office() or public.is_coordinator()));

create policy "student reads own certificate, staff read all" on public.certificates for select to authenticated
  using (student_id = public.current_student_id() or public.is_staff());

create policy "owner and staff read checks" on public.certificate_checks for select to authenticated
  using (public.is_staff() or code in (select code from public.certificates where student_id = public.current_student_id()));

create policy "everyone reads live jobs" on public.jobs for select using (status = 'live' or public.is_coordinator());
create policy "coordinator manages jobs" on public.jobs for all to authenticated using (public.is_coordinator()) with check (public.is_coordinator());

create policy "student reads own applications, coordinator all" on public.job_applications for select to authenticated
  using (student_id = public.current_student_id() or public.is_coordinator());
create policy "student applies" on public.job_applications for insert to authenticated
  with check (student_id = public.current_student_id() and stage = 'applied');
create policy "coordinator moves applications" on public.job_applications for update to authenticated using (public.is_coordinator());

create policy "public portfolios are readable" on public.portfolios for select
  using (is_public or student_id = public.current_student_id() or public.is_staff());
create policy "student edits own portfolio" on public.portfolios for update to authenticated
  using (student_id = public.current_student_id()) with check (student_id = public.current_student_id());

create policy "projects follow portfolio visibility" on public.portfolio_projects for select
  using (student_id = public.current_student_id() or public.is_staff()
         or exists (select 1 from public.portfolios p where p.student_id = portfolio_projects.student_id and p.is_public));
create policy "student manages own projects" on public.portfolio_projects for all to authenticated
  using (student_id = public.current_student_id()) with check (student_id = public.current_student_id());

-- Public portfolio pages need the student's name and programme, nothing else.
create or replace function public.public_portfolio(p_index text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'student', jsonb_build_object('id', s.id, 'fullName', s.full_name, 'programme', s.programme, 'classOf', s.class_of, 'indexNumber', s.index_number, 'email', s.email),
    'cleared', exists (select 1 from public.certificates c where c.student_id = s.id),
    'portfolio', to_jsonb(p),
    'projects', coalesce((select jsonb_agg(to_jsonb(pp) order by pp.created_at desc) from public.portfolio_projects pp where pp.student_id = s.id), '[]'::jsonb)
  )
  from public.students s join public.portfolios p on p.student_id = s.id
  where (s.index_number = p_index or s.id::text = p_index) and p.is_public
$$;
grant execute on function public.public_portfolio(text) to anon, authenticated;

-- Live updates for clearance screens.
alter publication supabase_realtime add table public.desk_clearances, public.clearance_messages, public.certificates;
