// ExitFlow jobs, applications and graduate portfolios: local (browser) store and skill matching.

export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface Portfolio {
  studentId: string;
  headline: string;
  bio: string;
  skills: string[];
  github: string;
  linkedin: string;
  cvName?: string;
  isPublic: boolean;
  projects: Project[];
}

export type JobStatus = 'live' | 'draft' | 'closed';
export type JobType = 'Full-Time' | 'National Service' | 'Remote' | 'Contract';
export const JOB_TYPES: JobType[] = ['Full-Time', 'National Service', 'Remote', 'Contract'];

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  jobType: JobType;
  salaryMin: number;
  salaryMax: number;
  requiredSkills: string[];
  description: string;
  status: JobStatus;
  closesAt?: string;
  postedAt: string;
}

export type Stage = 'applied' | 'shortlisted' | 'interview' | 'offer';

export interface Application {
  studentId: string;
  jobId: string;
  stage: Stage;
  appliedAt: string;
}

export interface MatchResult {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
}

const norm = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9+#]/g, '');

export function calculateMatchScore(candidateSkills: string[], requiredSkills: string[]): MatchResult {
  const have = new Set((candidateSkills || []).map(norm));
  const req = requiredSkills || [];
  if (req.length === 0) return { matchPercentage: 100, matchedSkills: [], missingSkills: [] };
  const matchedSkills = req.filter((r) => have.has(norm(r)));
  const missingSkills = req.filter((r) => !have.has(norm(r)));
  return { matchPercentage: Math.round((matchedSkills.length / req.length) * 100), matchedSkills, missingSkills };
}

export function formatGHS(min: number, max: number): string {
  if (!min && !max) return 'Pay not listed';
  const f = (n: number) => `GHS ${Number(n).toLocaleString('en-GB')}`;
  return min === max || !max ? `${f(min)} a month` : `${f(min)} to ${Number(max).toLocaleString('en-GB')} a month`;
}

/* ------------------------------- demo data ------------------------------- */

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

export const DEFAULT_JOBS: Job[] = [
  { id: 'job-001', title: 'Junior Cloud & Web Engineer', company: 'Hubtel Ghana', location: 'Accra (Kokomlemle)', jobType: 'Full-Time', salaryMin: 4500, salaryMax: 7500, requiredSkills: ['TypeScript', 'Next.js', 'React', 'Docker', 'AWS Cloud'], description: 'Design and deploy fintech services and merchant portals.', status: 'live', closesAt: daysFromNow(19), postedAt: daysFromNow(-2) },
  { id: 'job-002', title: 'Full Stack JavaScript Developer', company: 'mPharma Ghana', location: 'Remote (Accra base)', jobType: 'Remote', salaryMin: 5500, salaryMax: 8500, requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'RESTful APIs'], description: 'Build supply chain dashboards and inventory APIs.', status: 'live', closesAt: daysFromNow(24), postedAt: daysFromNow(-4) },
  { id: 'job-003', title: 'IT Systems & Infrastructure Associate', company: 'Stanbic Bank Ghana', location: 'Accra Financial Centre', jobType: 'National Service', salaryMin: 2500, salaryMax: 3500, requiredSkills: ['PostgreSQL', 'Git & GitHub', 'Cybersecurity', 'Python'], description: 'Support database audits and user access reviews.', status: 'live', closesAt: daysFromNow(30), postedAt: daysFromNow(-7) },
  { id: 'job-004', title: 'Graduate Software Engineer', company: 'Volta Health Systems', location: 'Tema', jobType: 'Full-Time', salaryMin: 5500, salaryMax: 5500, requiredSkills: ['React', 'Next.js', 'Git & GitHub', 'Docker', 'Kotlin'], description: 'Join the patient records team.', status: 'live', closesAt: daysFromNow(14), postedAt: daysFromNow(-4) },
  { id: 'job-005', title: 'Frontend Intern', company: 'Adinkra Studio', location: 'Remote', jobType: 'Contract', salaryMin: 2500, salaryMax: 2500, requiredSkills: ['React', 'Tailwind CSS', 'TypeScript'], description: 'Six-month paid internship.', status: 'draft', postedAt: daysFromNow(-1) },
  { id: 'job-006', title: 'Brand Designer', company: 'Osu Creative Co.', location: 'Accra', jobType: 'Full-Time', salaryMin: 4000, salaryMax: 6000, requiredSkills: ['Figma', 'Illustration'], description: 'Design campaigns for local brands.', status: 'closed', closesAt: daysFromNow(-10), postedAt: daysFromNow(-30) },
];

export function emptyPortfolio(studentId: string): Portfolio {
  return { studentId, headline: '', bio: '', skills: [], github: '', linkedin: '', isPublic: true, projects: [] };
}

const DERRICK_PORTFOLIO: Portfolio = {
  studentId: 'bcuc-cand-001',
  headline: 'Full-stack developer who replaces paper processes',
  bio: "Built ExitFlow, BlueCrest's online clearance portal, as my final-year project. Looking for graduate or National Service roles in Accra.",
  skills: ['TypeScript', 'Next.js', 'React', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Docker', 'Git & GitHub'],
  github: 'github.com/ADOdevworks',
  linkedin: '',
  cvName: undefined,
  isPublic: true,
  projects: [
    { id: 'proj-001', title: 'ExitFlow clearance portal', description: 'Final-year project: online exit clearance for BlueCrest.', technologies: ['Next.js', 'TypeScript', 'Supabase'], githubUrl: 'https://github.com/ADOdevworks/bluecrest-system' },
  ],
};

/* ------------------------------ local store ------------------------------ */

const JOBS_KEY = 'bcuc_jobs_v8';
const PORTFOLIOS_KEY = 'bcuc_portfolios_v8';
const APPS_KEY = 'bcuc_applications_v8';

const isBrowser = () => typeof window !== 'undefined';

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (isBrowser()) localStorage.setItem(key, JSON.stringify(value));
}

export const localJobs = {
  list(): Job[] {
    return read<Job[]>(JOBS_KEY, DEFAULT_JOBS);
  },
  save(job: Omit<Job, 'id' | 'postedAt'> & { id?: string }): Job {
    const list = this.list();
    const existing = job.id ? list.find((j) => j.id === job.id) : undefined;
    const saved: Job = { ...(existing || { postedAt: new Date().toISOString() }), ...job, id: job.id || `job-${Date.now()}` } as Job;
    write(JOBS_KEY, existing ? list.map((j) => (j.id === saved.id ? saved : j)) : [saved, ...list]);
    return saved;
  },
  remove(id: string) {
    write(JOBS_KEY, this.list().filter((j) => j.id !== id));
  },
  applications(): Application[] {
    return read<Application[]>(APPS_KEY, [
      { studentId: 'bcuc-cand-001', jobId: 'job-002', stage: 'interview', appliedAt: daysFromNow(-3) },
      { studentId: 'bcuc-cand-008', jobId: 'job-001', stage: 'applied', appliedAt: daysFromNow(-1) },
    ]);
  },
  apply(studentId: string, jobId: string) {
    const list = this.applications();
    if (list.some((a) => a.studentId === studentId && a.jobId === jobId)) return;
    write(APPS_KEY, [{ studentId, jobId, stage: 'applied', appliedAt: new Date().toISOString() }, ...list]);
  },
};

export const localPortfolios = {
  all(): Record<string, Portfolio> {
    return read<Record<string, Portfolio>>(PORTFOLIOS_KEY, { [DERRICK_PORTFOLIO.studentId]: DERRICK_PORTFOLIO });
  },
  get(studentId: string): Portfolio {
    return { ...emptyPortfolio(studentId), ...(this.all()[studentId] || {}) };
  },
  save(p: Portfolio) {
    write(PORTFOLIOS_KEY, { ...this.all(), [p.studentId]: p });
  },
};
