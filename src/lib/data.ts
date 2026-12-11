// ExitFlow data API. Every screen goes through here; it talks to Supabase or to the browser demo store.

import { BACKEND, sb } from './supabase-client';
import * as L from './clearance-ledger';
import {
  type Application,
  type Job,
  type Portfolio,
  type Project,
  emptyPortfolio,
  localJobs,
  localPortfolios,
} from './job-matching';
import type { ClearanceDeskKey, ClearanceRecord, HoldItem, StudentProfile, Submission } from './clearance-ledger';

export { BACKEND };
export type { StudentProfile, ClearanceDeskKey, ClearanceRecord, HoldItem, Submission, Job, Portfolio, Project, Application };

export type Session =
  | { role: 'student'; studentId: string; name: string; email: string }
  | { role: 'officer'; desk: ClearanceDeskKey; name: string; email: string }
  | { role: 'coordinator'; name: string; email: string };

export interface VerifiedCertificate {
  code: string;
  issuedAt: string;
  student: { id: string; indexNumber: string; fullName: string; programme: string; academicStanding: string; classOf: string };
  stamps: { office: ClearanceDeskKey; by?: string; at?: string }[];
}

export interface PublicPortfolio {
  student: { id: string; fullName: string; programme: string; classOf: string; indexNumber: string; email: string };
  cleared: boolean;
  portfolio: Portfolio;
}

export class DataError extends Error {}

export interface StaffMember {
  email: string;
  name: string;
  role: 'officer' | 'coordinator';
  desk?: ClearanceDeskKey;
  active: boolean;
}

const INVITES_KEY = 'bcuc_exitflow_invites_v8';
function localInvites(): StaffMember[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(INVITES_KEY) || '[]');
  } catch {
    return [];
  }
}

/* =============================== local ================================ */

const SESSION_KEY = 'bcuc_exitflow_session_v8';

// Staff emails open their office. Placeholder addresses until BlueCrest confirms them.
const STAFF: Record<string, Session> = {
  'finance@bluecrest.edu.gh': { role: 'officer', desk: 'finance', name: 'Linda Mensah', email: 'finance@bluecrest.edu.gh' },
  'registry@bluecrest.edu.gh': { role: 'officer', desk: 'registry', name: 'Michael Godson', email: 'registry@bluecrest.edu.gh' },
  'studentaffairs@bluecrest.edu.gh': { role: 'officer', desk: 'affairs', name: 'Samuel Quaye', email: 'studentaffairs@bluecrest.edu.gh' },
  'library@bluecrest.edu.gh': { role: 'officer', desk: 'library', name: 'Abena Asante', email: 'library@bluecrest.edu.gh' },
  'careers@bluecrest.edu.gh': { role: 'officer', desk: 'alumni', name: 'Kwame Boateng', email: 'careers@bluecrest.edu.gh' },
  'coordinator@bluecrest.edu.gh': { role: 'coordinator', name: 'Kwame Boateng', email: 'coordinator@bluecrest.edu.gh' },
};

export const DEMO_LOGINS = {
  student: '300622032480',
  officer: 'library@bluecrest.edu.gh',
  coordinator: 'coordinator@bluecrest.edu.gh',
};

function localSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

function setLocalSession(s: Session | null) {
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else localStorage.removeItem(SESSION_KEY);
  if (s?.role === 'student') L.setActiveCandidate(s.studentId);
  if (s?.role === 'officer') L.setStaffDesk(s.desk);
}

function withCode(s: StudentProfile): StudentProfile {
  return L.calculateClearanceProgress(s).isFullyCleared ? { ...s, certificateCode: L.certificateCode(s), certificateIssuedAt: L.clearedOn(s) } : s;
}

/* ============================== supabase ============================== */

const STUDENT_SELECT = '*, desk_clearances(*), clearance_messages(*), certificates(code, issued_at)';

function fromRow(row: any): StudentProfile {
  const status = {} as Record<ClearanceDeskKey, ClearanceRecord>;
  L.DESK_ORDER.forEach((k) => {
    const d = (row.desk_clearances || []).find((x: any) => x.office_key === k) || {};
    status[k] = {
      status: d.status || 'pending',
      clearedBy: d.decided_by || undefined,
      clearedAt: d.cleared_at || undefined,
      heldAt: d.held_at || undefined,
      remarks: d.remarks || undefined,
      items: d.items || [],
      submission: d.submission || undefined,
      messages: (row.clearance_messages || [])
        .filter((m: any) => m.office_key === k)
        .sort((a: any, b: any) => a.created_at.localeCompare(b.created_at))
        .map((m: any) => ({ from: m.sender, name: m.sender_name, text: m.body, at: m.created_at })),
    };
  });
  const cert = Array.isArray(row.certificates) ? row.certificates[0] : row.certificates;
  return {
    id: row.id,
    indexNumber: row.index_number,
    fullName: row.full_name,
    institutionalEmail: row.email,
    phone: row.phone || undefined,
    programme: row.programme,
    academicStanding: row.academic_standing,
    gpa: Number(row.gpa),
    classOf: row.class_of,
    openedAt: row.opened_at,
    clearanceStatus: status,
    certificateCode: cert?.code,
    certificateIssuedAt: cert?.issued_at,
  };
}

function jobFromRow(r: any): Job {
  return {
    id: r.id,
    title: r.title,
    company: r.company,
    location: r.location,
    jobType: r.job_type,
    salaryMin: r.salary_min,
    salaryMax: r.salary_max,
    requiredSkills: r.required_skills || [],
    description: r.description,
    status: r.status,
    closesAt: r.closes_at || undefined,
    postedAt: r.posted_at,
  };
}

function portfolioFromRows(studentId: string, p: any, projects: any[]): Portfolio {
  return {
    ...emptyPortfolio(studentId),
    headline: p?.headline || '',
    bio: p?.bio || '',
    skills: p?.skills || [],
    github: p?.github || '',
    linkedin: p?.linkedin || '',
    cvName: p?.cv_name || undefined,
    isPublic: p?.is_public ?? true,
    projects: (projects || []).map((x) => ({
      id: x.id,
      title: x.title,
      description: x.description,
      technologies: x.technologies || [],
      githubUrl: x.github_url || undefined,
      liveUrl: x.live_url || undefined,
    })),
  };
}

function notFound(id: string) {
  const v = id.trim();
  if (!v) return 'Enter your student ID or staff email.';
  return v.includes('@')
    ? `We could not find ${v}. Office staff need an invite from the clearance coordinator first.`
    : `We could not find student ID ${v}. It is the 12-digit number on your ID card.`;
}

async function must<T>(p: PromiseLike<{ data: T; error: any }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new DataError(error.message);
  return data;
}

async function supabaseSession(): Promise<Session | null> {
  const { data } = await sb().auth.getUser();
  const user = data.user;
  if (!user) return null;
  const staff = await sb().from('staff_members').select('*').eq('auth_user_id', user.id).maybeSingle();
  if (staff.data) {
    return staff.data.role === 'coordinator'
      ? { role: 'coordinator', name: staff.data.full_name, email: staff.data.email }
      : { role: 'officer', desk: staff.data.office_key, name: staff.data.full_name, email: staff.data.email };
  }
  const st = await sb().from('students').select('id, full_name, email').eq('auth_user_id', user.id).maybeSingle();
  if (st.data) return { role: 'student', studentId: st.data.id, name: st.data.full_name, email: st.data.email };
  return null;
}

/* ================================ API ================================= */

const isSb = BACKEND === 'supabase';

export const api = {
  backend: BACKEND,

  /* ---------- sessions ---------- */

  async session(): Promise<Session | null> {
    return isSb ? supabaseSession() : localSession();
  },

  async signIn(identifier: string, password: string): Promise<Session> {
    const id = identifier.trim().toLowerCase();
    if (isSb) {
      const email = await must(sb().rpc('login_email', { identifier: id }));
      if (!email) throw new DataError(/^\d+$/.test(id) ? `We could not find student ID ${id}.` : 'We could not find that email.');
      const { error } = await sb().auth.signInWithPassword({ email: email as string, password });
      if (error) throw new DataError(error.message.includes('Invalid') ? 'That password is not right. Use “Forgot password?” to set a new one.' : error.message);
      const s = await supabaseSession();
      if (!s) throw new DataError('Your account is not linked to a student or office yet. Ask Student Affairs.');
      return s;
    }
    // Demo store: any password works.
    let s: Session | undefined = STAFF[id];
    if (!s) {
      const st = L.getStoredCandidates().find((c) => c.indexNumber === id || c.institutionalEmail.toLowerCase() === id);
      if (!st) throw new DataError(/^\d+$/.test(id) ? `We could not find student ID ${id}. Check the number on your ID card, or ask Student Affairs.` : 'We could not find that email. Students sign in with their 12-digit student ID.');
      s = { role: 'student', studentId: st.id, name: st.fullName, email: st.institutionalEmail };
    }
    setLocalSession(s);
    return s;
  },

  async signOut() {
    if (isSb) await sb().auth.signOut();
    else setLocalSession(null);
  },

  /** Step 1 of activation: find the student and email them a 6-digit code. Returns the email used. */
  async startActivation(indexNumber: string): Promise<string> {
    if (isSb) {
      const email = await must(sb().rpc('login_email', { identifier: indexNumber.trim() }));
      if (!email) throw new DataError(notFound(indexNumber));
      const { error } = await sb().auth.signInWithOtp({ email: email as string, options: { shouldCreateUser: true } });
      if (error) throw new DataError(/rate|seconds/i.test(error.message) ? 'We just sent you a code. Wait a minute before asking for another.' : error.message);
      return email as string;
    }
    const key = indexNumber.trim().toLowerCase();
    if (STAFF[key]) return key;
    const st = L.getStoredCandidates().find((c) => c.indexNumber === key || c.institutionalEmail.toLowerCase() === key);
    if (!st) throw new DataError(notFound(indexNumber));
    return st.institutionalEmail;
  },

  async verifyActivation(email: string, code: string) {
    if (isSb) {
      const { error } = await sb().auth.verifyOtp({ email, token: code, type: 'email' });
      if (error) throw new DataError('That code is not right or has expired. Ask for a new one.');
    }
    // Demo store: any 6 digits are accepted.
  },

  async setPassword(email: string, password: string): Promise<Session> {
    if (isSb) {
      const { error } = await sb().auth.updateUser({ password });
      if (error) throw new DataError(error.message);
      const s = await supabaseSession();
      if (!s) throw new DataError('Your account is not linked to a student record yet. Ask Student Affairs.');
      return s;
    }
    if (STAFF[email]) {
      setLocalSession(STAFF[email]);
      return STAFF[email];
    }
    const st = L.getStoredCandidates().find((c) => c.institutionalEmail === email)!;
    const s: Session = { role: 'student', studentId: st.id, name: st.fullName, email };
    setLocalSession(s);
    return s;
  },

  /* ---------- students and clearance ---------- */

  async student(id: string): Promise<StudentProfile | null> {
    if (isSb) {
      const row = await must(sb().from('students').select(STUDENT_SELECT).eq('id', id).maybeSingle());
      return row ? fromRow(row) : null;
    }
    const s = L.getCandidate(id);
    return s ? withCode(s) : null;
  },

  async students(): Promise<StudentProfile[]> {
    if (isSb) {
      const rows = await must(sb().from('students').select(STUDENT_SELECT).order('full_name'));
      return (rows || []).map(fromRow);
    }
    return L.getStoredCandidates().map(withCode);
  },

  async decide(studentId: string, desk: ClearanceDeskKey, status: 'approved' | 'rejected', remarks: string, officerName: string) {
    if (isSb) {
      const now = new Date().toISOString();
      const meta = L.DESK_METADATA[desk];
      const patch =
        status === 'approved'
          ? { status, cleared_at: now, held_at: null, submission: null, remarks: remarks || null, decided_by: `${meta.officerName} (${meta.officerTitle})`, updated_at: now }
          : { status, held_at: now, submission: null, remarks, decided_by: `${meta.officerName} (${meta.officerTitle})`, updated_at: now };
      await must(sb().from('desk_clearances').update(patch).eq('student_id', studentId).eq('office_key', desk));
      if (status === 'rejected' && remarks)
        await must(sb().from('clearance_messages').insert({ student_id: studentId, office_key: desk, sender: 'office', sender_name: officerName, body: remarks }));
      return;
    }
    // A new decision always closes any open resubmission.
    L.updateCandidateClearance(studentId, desk, status, remarks);
  },

  async clearMany(ids: string[], desk: ClearanceDeskKey, officerName: string) {
    for (const id of ids) await api.decide(id, desk, 'approved', '', officerName);
  },

  async submitHold(studentId: string, desk: ClearanceDeskKey, sub: Omit<Submission, 'at'>, studentName: string) {
    if (isSb) {
      await must(
        sb().rpc('submit_hold_response', {
          p_office: desk,
          p_kind: sub.kind,
          p_file_name: sub.fileName ?? null,
          p_file_size: sub.fileSize ?? null,
          p_message: sub.message ?? '',
        })
      );
      return;
    }
    L.submitHoldResponse(studentId, desk, sub, studentName);
  },

  async importStudents(rows: { fullName: string; indexNumber: string; programme: string; email: string; classOf: string }[]) {
    if (isSb) {
      await must(
        sb()
          .from('students')
          .upsert(
            rows.map((r) => ({ full_name: r.fullName, index_number: r.indexNumber, programme: r.programme, email: r.email, class_of: r.classOf })),
            { onConflict: 'index_number', ignoreDuplicates: true }
          )
      );
      return;
    }
    L.addCandidates(rows.map((r) => L.newCandidate(r.fullName, r.indexNumber, r.programme, r.email, r.classOf)));
  },

  /* ---------- staff ---------- */

  async staff(): Promise<StaffMember[]> {
    if (isSb) {
      const rows = (await must(sb().from('staff_members').select('email, full_name, role, office_key, auth_user_id'))) as any[];
      return rows.map((r) => ({ email: r.email, name: r.full_name, role: r.role, desk: r.office_key ?? undefined, active: !!r.auth_user_id }));
    }
    const base: StaffMember[] = Object.values(STAFF).map((s) => ({ email: s.email, name: s.name, role: s.role === 'coordinator' ? 'coordinator' : 'officer', desk: s.role === 'officer' ? s.desk : undefined, active: true }));
    return [...base, ...localInvites()];
  },

  async inviteOfficer(email: string, name: string, desk: ClearanceDeskKey) {
    const clean = email.trim().toLowerCase();
    if (isSb) {
      // They activate with this email; link_auth_user ties the account to the row.
      await must(sb().from('staff_members').insert({ email: clean, full_name: name.trim(), role: 'officer', office_key: desk }));
      return;
    }
    const list = localInvites();
    if (list.some((s) => s.email === clean) || STAFF[clean]) throw new DataError('That email already has access.');
    localStorage.setItem(INVITES_KEY, JSON.stringify([...list, { email: clean, name: name.trim(), role: 'officer', desk, active: false }]));
    L.dispatchLedgerSync();
  },

  /* ---------- certificates ---------- */

  async verifyCertificate(code: string, org = ''): Promise<VerifiedCertificate | null> {
    if (!code.trim()) return null;
    if (isSb) {
      const res = (await must(sb().rpc('verify_certificate', { p_code: code, p_org: org }))) as any;
      return res || null;
    }
    const s = L.findByCertificateCode(code);
    if (!s || !L.calculateClearanceProgress(s).isFullyCleared) return null;
    L.logCertificateCheck(L.certificateCode(s), org);
    return {
      code: L.certificateCode(s),
      issuedAt: L.clearedOn(s)!,
      student: { id: s.id, indexNumber: s.indexNumber, fullName: s.fullName, programme: s.programme, academicStanding: s.academicStanding, classOf: s.classOf },
      stamps: L.DESK_ORDER.map((k) => ({ office: k, by: s.clearanceStatus[k].clearedBy, at: s.clearanceStatus[k].clearedAt })),
    };
  },

  async certificateChecks(code: string): Promise<{ org: string; at: string }[]> {
    if (isSb) {
      const rows = await must(sb().from('certificate_checks').select('org, checked_at').eq('code', code).order('checked_at', { ascending: false }));
      return (rows || []).map((r: any) => ({ org: r.org, at: r.checked_at }));
    }
    return L.getCertificateChecks(code).map((c) => ({ org: c.org, at: c.at }));
  },

  /* ---------- jobs ---------- */

  async jobs(includeAll = false): Promise<Job[]> {
    if (isSb) {
      let q = sb().from('jobs').select('*').order('posted_at', { ascending: false });
      if (!includeAll) q = q.eq('status', 'live');
      return ((await must(q)) || []).map(jobFromRow);
    }
    const list = localJobs.list();
    return includeAll ? list : list.filter((j) => j.status === 'live');
  },

  async saveJob(job: Omit<Job, 'id' | 'postedAt'> & { id?: string }): Promise<void> {
    if (isSb) {
      const row = {
        title: job.title,
        company: job.company,
        location: job.location,
        job_type: job.jobType,
        salary_min: job.salaryMin,
        salary_max: job.salaryMax,
        required_skills: job.requiredSkills,
        description: job.description,
        status: job.status,
        closes_at: job.closesAt || null,
      };
      await must(job.id ? sb().from('jobs').update(row).eq('id', job.id) : sb().from('jobs').insert(row));
      return;
    }
    localJobs.save(job);
    L.dispatchLedgerSync();
  },

  async deleteJob(id: string) {
    if (isSb) await must(sb().from('jobs').delete().eq('id', id));
    else localJobs.remove(id);
  },

  async applications(studentId?: string): Promise<Application[]> {
    if (isSb) {
      let q = sb().from('job_applications').select('*');
      if (studentId) q = q.eq('student_id', studentId);
      return ((await must(q)) || []).map((r: any) => ({ studentId: r.student_id, jobId: r.job_id, stage: r.stage, appliedAt: r.applied_at }));
    }
    const all = localJobs.applications();
    return studentId ? all.filter((a) => a.studentId === studentId) : all;
  },

  async apply(studentId: string, jobId: string) {
    if (isSb) await must(sb().from('job_applications').insert({ student_id: studentId, job_id: jobId }));
    else localJobs.apply(studentId, jobId);
  },

  /* ---------- portfolios ---------- */

  async portfolio(studentId: string): Promise<Portfolio> {
    if (isSb) {
      const [p, projects] = await Promise.all([
        must(sb().from('portfolios').select('*').eq('student_id', studentId).maybeSingle()),
        must(sb().from('portfolio_projects').select('*').eq('student_id', studentId).order('created_at', { ascending: false })),
      ]);
      return portfolioFromRows(studentId, p, projects as any[]);
    }
    return localPortfolios.get(studentId);
  },

  async savePortfolio(p: Portfolio) {
    if (isSb) {
      await must(
        sb()
          .from('portfolios')
          .update({ headline: p.headline, bio: p.bio, skills: p.skills, github: p.github, linkedin: p.linkedin, cv_name: p.cvName ?? null, is_public: p.isPublic, updated_at: new Date().toISOString() })
          .eq('student_id', p.studentId)
      );
      return;
    }
    localPortfolios.save(p);
    L.dispatchLedgerSync();
  },

  async addProject(studentId: string, pr: Omit<Project, 'id'>) {
    if (isSb) {
      await must(
        sb().from('portfolio_projects').insert({ student_id: studentId, title: pr.title, description: pr.description, technologies: pr.technologies, github_url: pr.githubUrl || null, live_url: pr.liveUrl || null })
      );
      return;
    }
    const p = localPortfolios.get(studentId);
    localPortfolios.save({ ...p, projects: [{ ...pr, id: `proj-${Date.now()}` }, ...p.projects] });
  },

  async updateProject(studentId: string, pr: Project) {
    if (isSb) {
      await must(
        sb().from('portfolio_projects').update({ title: pr.title, description: pr.description, technologies: pr.technologies, github_url: pr.githubUrl || null, live_url: pr.liveUrl || null }).eq('id', pr.id)
      );
      return;
    }
    const p = localPortfolios.get(studentId);
    localPortfolios.save({ ...p, projects: p.projects.map((x) => (x.id === pr.id ? pr : x)) });
  },

  async deleteProject(studentId: string, projectId: string) {
    if (isSb) {
      await must(sb().from('portfolio_projects').delete().eq('id', projectId));
      return;
    }
    const p = localPortfolios.get(studentId);
    localPortfolios.save({ ...p, projects: p.projects.filter((x) => x.id !== projectId) });
  },

  async publicPortfolio(idOrIndex: string): Promise<PublicPortfolio | null> {
    if (isSb) {
      const res = (await must(sb().rpc('public_portfolio', { p_index: idOrIndex }))) as any;
      if (!res) return null;
      return { student: res.student, cleared: res.cleared, portfolio: portfolioFromRows(res.student.id, res.portfolio, res.projects) };
    }
    const s = L.getCandidate(idOrIndex);
    if (!s) return null;
    const p = localPortfolios.get(s.id);
    if (!p.isPublic) return null;
    return {
      student: { id: s.id, fullName: s.fullName, programme: s.programme, classOf: s.classOf, indexNumber: s.indexNumber, email: s.institutionalEmail },
      cleared: L.calculateClearanceProgress(s).isFullyCleared,
      portfolio: p,
    };
  },

  /* ---------- live updates ---------- */

  subscribe(onChange: () => void): () => void {
    if (isSb) {
      const ch = sb()
        .channel(`exitflow-${Math.random().toString(36).slice(2)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'desk_clearances' }, onChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'clearance_messages' }, onChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'certificates' }, onChange)
        .subscribe();
      return () => {
        sb().removeChannel(ch);
      };
    }
    return L.subscribeToLedgerSync(onChange);
  },
};
