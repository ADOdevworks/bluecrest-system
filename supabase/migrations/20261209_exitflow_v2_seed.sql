-- ExitFlow v2 demo data. Office emails, officer names and every student are placeholders.

insert into public.offices (key, name, short_name, email, location, officer_name, officer_title, sort) values
  ('finance',  'Finance & Accounts',          'Finance',         'finance@bluecrest.edu.gh',        'Accounts office, Main Block',  'Mrs. Linda Mensah',   'Bursar', 1),
  ('registry', 'Academic Registry',           'Registry',        'registry@bluecrest.edu.gh',       'Registry, Admin Block',        'Mr. Michael Godson',  'Head of Registry', 2),
  ('affairs',  'Student Affairs',             'Student Affairs', 'studentaffairs@bluecrest.edu.gh', 'Student Affairs front desk',   'Dr. Samuel Quaye',    'Dean of Students', 3),
  ('library',  'Library',                     'Library',         'library@bluecrest.edu.gh',        'Ground floor, Main Block',     'Mrs. Abena Asante',   'Head Librarian', 4),
  ('alumni',   'Alumni Relations & Careers',  'Alumni',          'careers@bluecrest.edu.gh',        'Careers office, Admin Block',  'Prof. Kwame Boateng', 'Director of Alumni Relations', 5)
on conflict (key) do nothing;

insert into public.staff_members (email, full_name, role, office_key) values
  ('finance@bluecrest.edu.gh',        'Linda Mensah',   'officer', 'finance'),
  ('registry@bluecrest.edu.gh',       'Michael Godson', 'officer', 'registry'),
  ('studentaffairs@bluecrest.edu.gh', 'Samuel Quaye',   'officer', 'affairs'),
  ('library@bluecrest.edu.gh',        'Abena Asante',   'officer', 'library'),
  ('careers@bluecrest.edu.gh',        'Kwame Boateng',  'officer', 'alumni'),
  ('coordinator@bluecrest.edu.gh',    'Kwame Boateng',  'coordinator', null)
on conflict (email) do nothing;

insert into public.students (index_number, full_name, email, phone, programme, academic_standing, gpa, opened_at) values
  ('300622032480', 'Ayornu Derrick Otu',        'ayornu.derrick@bluecrest.edu.gh',   '024 000 4417', 'BSc Information Technology', 'First Class Honours', 3.88, now() - interval '16 days'),
  ('400622019451', 'Beatrice Naa Korkoi Abbey', 'beatrice.naa@bluecrest.edu.gh',     null, 'BSc Information Technology', 'First Class Honours', 3.75, now() - interval '16 days'),
  ('300622041289', 'Emmanuel Kwesi Boateng',    'emmanuel.kwesi@bluecrest.edu.gh',   null, 'BBA Accounting',             'Second Class Upper', 3.62, now() - interval '16 days'),
  ('300622031177', 'Efua Mensah-Bonsu',         'efua.mensahbonsu@bluecrest.edu.gh', null, 'BSc Computer Science',       'Second Class Upper', 3.40, now() - interval '16 days'),
  ('300622030942', 'Kofi Agyeman',              'kofi.agyeman@bluecrest.edu.gh',     null, 'BBA Accounting',             'Second Class Upper', 3.40, now() - interval '16 days'),
  ('300622032015', 'Nana Akua Owusu',           'nana.akua@bluecrest.edu.gh',        null, 'BSc Information Technology', 'Second Class Upper', 3.40, now() - interval '16 days'),
  ('300622031560', 'Yaw Darko',                 'yaw.darko@bluecrest.edu.gh',        null, 'Diploma in Fashion Design',  'Second Class Upper', 3.40, now() - interval '16 days'),
  ('300622030311', 'Abigail Tetteh',            'abigail.tetteh@bluecrest.edu.gh',   null, 'BSc Computer Science',       'First Class Honours', 3.81, now() - interval '16 days'),
  ('300622031888', 'Selorm Kpodo',              'selorm.kpodo@bluecrest.edu.gh',     null, 'BA Communication Studies',   'Second Class Upper', 3.40, now() - interval '16 days'),
  ('300622032239', 'Ruth Amankwah',             'ruth.amankwah@bluecrest.edu.gh',    null, 'BBA Marketing',              'Second Class Upper', 3.40, now() - interval '16 days'),
  ('300622030777', 'Ibrahim Sulemana',          'ibrahim.sulemana@bluecrest.edu.gh', null, 'BSc Information Technology', 'Second Class Upper', 3.40, now() - interval '16 days'),
  ('300622031402', 'Gifty Asamoah',             'gifty.asamoah@bluecrest.edu.gh',    null, 'BSc Computer Science',       'Second Class Upper', 3.40, now() - interval '16 days')
on conflict (index_number) do nothing;

-- Clearance state per student, one letter per office in order
-- finance, registry, affairs, library, alumni: C cleared, P pending, H hold, R hold with resubmission.
with plan(index_number, codes) as (values
  ('300622032480','CCCHC'), ('400622019451','CPCPP'), ('300622041289','PPCCP'), ('300622031177','CCCPC'),
  ('300622030942','CCCPP'), ('300622032015','CCPHC'), ('300622031560','CCCRC'), ('300622030311','CCCCC'),
  ('300622031888','CPCPC'), ('300622032239','HCCHP'), ('300622030777','CCCPC'), ('300622031402','PPPPP')
), expanded as (
  select s.id as student_id, o.key, o.sort, o.officer_name, o.officer_title, substr(p.codes, o.sort, 1) as code
  from plan p join public.students s using (index_number) cross join public.offices o
), holds(key, remarks, items) as (values
  ('finance',  'Semester 2 balance of GHS 450.00 is unpaid. Pay at Accounts or by MoMo and send the receipt.',
               '[{"label":"Semester 2 tuition balance","ref":"INV-2025-0412","detail":"Level 400","feeGhs":450}]'::jsonb),
  ('registry', 'One course result is missing from your transcript. Bring your result slip for CSC 402 to the Registry.',
               '[{"label":"CSC 402 result missing","ref":"CSC 402","detail":"Semester 1, Level 400"}]'::jsonb),
  ('affairs',  'Your hostel key has not been returned. Return it at the Student Affairs front desk.',
               '[{"label":"Hostel key, Block B room 14","ref":"KEY-B14"}]'::jsonb),
  ('library',  'One book is 6 days overdue. Return it or pay the GHS 12.00 late fee.',
               jsonb_build_array(jsonb_build_object('label','Fundamentals of Database Systems','ref','BCL-004812','detail','Elmasri & Navathe, 7th ed.','due', now() - interval '6 days','feeGhs',12))),
  ('alumni',   'Your graduate portfolio is not published yet. Add at least one project and publish it.',
               '[{"label":"Graduate portfolio not published"}]'::jsonb)
)
update public.desk_clearances d set
  status = case e.code when 'C' then 'approved' when 'P' then 'pending' else 'rejected' end,
  decided_by = case when e.code = 'P' then null else e.officer_name || ' (' || e.officer_title || ')' end,
  cleared_at = case when e.code = 'C' then now() - make_interval(days => 14 - (e.sort - 1) * 2) else null end,
  held_at = case when e.code in ('H','R') then now() - make_interval(days => 14 - (e.sort - 1) * 2) else null end,
  remarks = case e.code
    when 'C' then case e.key when 'finance' then 'Fees settled in full.' when 'registry' then 'All credits confirmed.'
                  when 'affairs' then 'No disciplinary record.' when 'library' then 'No books on loan.' else 'Portfolio published and checked.' end
    when 'P' then null
    else h.remarks end,
  items = case when e.code in ('H','R') then h.items else '[]'::jsonb end,
  submission = case when e.code = 'R' then jsonb_build_object('kind','paid','fileName','momo-receipt.jpg','fileSize',284000,
                 'message','Paid the fee by MoMo this morning. Please clear me.','at', now() - interval '2 hours') else null end
from expanded e join holds h on h.key = e.key
where d.student_id = e.student_id and d.office_key = e.key;

-- The office's hold message opens each thread.
insert into public.clearance_messages (student_id, office_key, sender, sender_name, body, created_at)
select d.student_id, d.office_key, 'office', regexp_replace(o.officer_name, '^(Mrs|Mr|Ms|Dr|Prof)\.?\s+', ''), d.remarks, d.held_at
from public.desk_clearances d join public.offices o on o.key = d.office_key
where d.status = 'rejected'
  and not exists (select 1 from public.clearance_messages m where m.student_id = d.student_id and m.office_key = d.office_key);

insert into public.clearance_messages (student_id, office_key, sender, sender_name, body, created_at)
select s.id, 'library', 'student', s.full_name, 'I lent it to a friend. I am getting it back, or I will pay the fee tomorrow.', now() - interval '5 days'
from public.students s where s.index_number = '300622032480'
  and not exists (select 1 from public.clearance_messages m where m.student_id = s.id and m.sender = 'student');

update public.portfolios p set
  headline = 'Full-stack developer who replaces paper processes',
  bio = 'Built ExitFlow, BlueCrest''s online clearance portal, as my final-year project. Looking for graduate or National Service roles in Accra.',
  skills = array['TypeScript','Next.js','React','Node.js','PostgreSQL','Tailwind CSS','Docker','Git & GitHub'],
  github = 'github.com/ADOdevworks'
from public.students s where s.id = p.student_id and s.index_number = '300622032480';

insert into public.portfolio_projects (student_id, title, description, technologies, github_url, live_url)
select s.id, 'ExitFlow clearance portal', 'Final-year project: online exit clearance for BlueCrest.',
       array['Next.js','TypeScript','Supabase'], 'https://github.com/ADOdevworks/bluecrest-system', null
from public.students s where s.index_number = '300622032480'
  and not exists (select 1 from public.portfolio_projects pp where pp.student_id = s.id);

insert into public.jobs (title, company, location, job_type, salary_min, salary_max, required_skills, description, status, closes_at, posted_at)
select * from (values
  ('Junior Cloud & Web Engineer', 'Hubtel Ghana', 'Accra (Kokomlemle)', 'Full-Time', 4500, 7500,
   array['TypeScript','Next.js','React','Docker','AWS Cloud'], 'Design and deploy fintech services and merchant portals.', 'live', (now() + interval '19 days')::date, now() - interval '2 days'),
  ('Full Stack JavaScript Developer', 'mPharma Ghana', 'Remote (Accra base)', 'Remote', 5500, 8500,
   array['React','Node.js','TypeScript','PostgreSQL','RESTful APIs'], 'Build supply chain dashboards and inventory APIs.', 'live', (now() + interval '24 days')::date, now() - interval '4 days'),
  ('IT Systems & Infrastructure Associate', 'Stanbic Bank Ghana', 'Accra Financial Centre', 'National Service', 2500, 3500,
   array['PostgreSQL','Git & GitHub','Cybersecurity','Python'], 'Support database audits and user access reviews.', 'live', (now() + interval '30 days')::date, now() - interval '7 days'),
  ('Graduate Software Engineer', 'Volta Health Systems', 'Tema', 'Full-Time', 5500, 5500,
   array['React','Next.js','Git & GitHub','Docker','Kotlin'], 'Join the patient records team.', 'live', (now() + interval '14 days')::date, now() - interval '4 days'),
  ('Frontend Intern', 'Adinkra Studio', 'Remote', 'Contract', 2500, 2500,
   array['React','Tailwind CSS','TypeScript'], 'Six-month paid internship.', 'draft', null, now() - interval '1 day'),
  ('Brand Designer', 'Osu Creative Co.', 'Accra', 'Full-Time', 4000, 6000,
   array['Figma','Illustration'], 'Design campaigns for local brands.', 'closed', (now() - interval '10 days')::date, now() - interval '30 days')
) as v(title, company, location, job_type, salary_min, salary_max, required_skills, description, status, closes_at, posted_at)
where not exists (select 1 from public.jobs);
