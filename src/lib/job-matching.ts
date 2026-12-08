// ExitFlow - Algorithmic Career Matching & Portfolio Engine v7
// BlueCrest University College Ghana

export interface ProjectArtifact {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface StudentPortfolio {
  studentId: string;
  skills: string[];
  projects: ProjectArtifact[];
  bio?: string;
}

export interface JobOpening {
  id: string;
  title: string;
  company: string;
  location: string;
  jobType: 'Full-Time' | 'National Service' | 'Remote' | 'Contract';
  salaryMinGhs: number;
  salaryMaxGhs: number;
  requiredSkills: string[];
  description: string;
  postedAt: string;
}

export interface MatchResult {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
}

export const INITIAL_PORTFOLIO: StudentPortfolio = {
  studentId: 'bcuc-cand-001',
  skills: ['TypeScript', 'Next.js', 'React', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Docker', 'Git & GitHub'],
  projects: [
    {
      id: 'proj-001',
      title: 'ExitFlow: Autonomous Exit Clearance & Graduate Portfolio System',
      description: 'Distributed web portal with multi-desk reactive ledger and discrete mathematical career matching.',
      technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'BroadcastChannel'],
      liveUrl: 'https://bluecrest-exitflow.vercel.app',
      githubUrl: 'https://github.com/ADOdevworks/bluecrest-system',
    },
  ],
};

export const DEFAULT_JOB_OPENINGS: JobOpening[] = [
  {
    id: 'job-001',
    title: 'Junior Cloud & Web Engineer',
    company: 'Hubtel Ghana',
    location: 'Accra, Ghana (Kokomlemle)',
    jobType: 'Full-Time',
    salaryMinGhs: 4500,
    salaryMaxGhs: 7500,
    requiredSkills: ['TypeScript', 'Next.js', 'React', 'Docker', 'AWS Cloud'],
    description: 'Design and deploy fintech microservices and merchant customer portals.',
    postedAt: '2025-05-14T09:00:00.000Z',
  },
  {
    id: 'job-002',
    title: 'IT Systems & Infrastructure Associate (NSS)',
    company: 'Stanbic Bank Ghana',
    location: 'Accra Financial Centre',
    jobType: 'National Service',
    salaryMinGhs: 2500,
    salaryMaxGhs: 3500,
    requiredSkills: ['PostgreSQL', 'Git & GitHub', 'Cybersecurity', 'Python'],
    description: 'Support core enterprise database audits and departmental user access compliance.',
    postedAt: '2025-05-12T11:00:00.000Z',
  },
  {
    id: 'job-003',
    title: 'Full Stack JavaScript Developer',
    company: 'mPharma Ghana',
    location: 'Remote (Accra Base)',
    jobType: 'Remote',
    salaryMinGhs: 5500,
    salaryMaxGhs: 8500,
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'RESTful APIs'],
    description: 'Build healthcare supply chain analytics dashboards and inventory APIs.',
    postedAt: '2025-05-10T14:30:00.000Z',
  },
];

const JOBS_KEY = 'bcuc_jobs_master_v7';
const PORTFOLIOS_KEY = 'bcuc_portfolios_master_v7';

export function calculateMatchScore(candidateSkills: any, requiredSkills: any): MatchResult {
  const cSkills: string[] = Array.isArray(candidateSkills)
    ? candidateSkills.map((s) => String(s).toLowerCase().trim())
    : [];

  let rSkills: string[] = [];
  if (Array.isArray(requiredSkills)) {
    rSkills = requiredSkills.map((s) => String(s).toLowerCase().trim());
  } else if (typeof requiredSkills === 'string') {
    rSkills = (requiredSkills as string).split(',').map((s) => s.toLowerCase().trim()).filter(Boolean);
  }

  if (rSkills.length === 0) {
    return { matchPercentage: 100, matchedSkills: [], missingSkills: [] };
  }

  const matched = rSkills.filter((req) => cSkills.includes(req));
  const missing = rSkills.filter((req) => !cSkills.includes(req));
  const score = Math.round((matched.length / rSkills.length) * 100);

  return {
    matchPercentage: score,
    matchedSkills: matched.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
    missingSkills: missing.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
  };
}

export function getStoredJobs(): JobOpening[] {
  if (typeof window === 'undefined') return DEFAULT_JOB_OPENINGS;
  try {
    const raw = localStorage.getItem(JOBS_KEY);
    if (!raw) {
      localStorage.setItem(JOBS_KEY, JSON.stringify(DEFAULT_JOB_OPENINGS));
      return DEFAULT_JOB_OPENINGS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(JOBS_KEY, JSON.stringify(DEFAULT_JOB_OPENINGS));
      return DEFAULT_JOB_OPENINGS;
    }
    return parsed.map((j) => ({
      ...j,
      requiredSkills: Array.isArray(j.requiredSkills) ? j.requiredSkills : ['IT'],
    }));
  } catch (err) {
    return DEFAULT_JOB_OPENINGS;
  }
}

export function addJobOpening(job: Omit<JobOpening, 'id' | 'postedAt'>): JobOpening {
  const current = getStoredJobs();
  const newJob: JobOpening = {
    ...job,
    id: `job-${Date.now()}`,
    postedAt: new Date().toISOString(),
    requiredSkills: Array.isArray(job.requiredSkills) ? job.requiredSkills : ['IT'],
  };
  const updated = [newJob, ...current];
  if (typeof window !== 'undefined') {
    localStorage.setItem(JOBS_KEY, JSON.stringify(updated));
  }
  return newJob;
}

export function deleteJobOpening(id: string): void {
  const current = getStoredJobs();
  const updated = current.filter((j) => j.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem(JOBS_KEY, JSON.stringify(updated));
  }
}

export function getStudentPortfolio(studentId: string): StudentPortfolio {
  if (typeof window === 'undefined') return { ...INITIAL_PORTFOLIO, studentId };
  try {
    const raw = localStorage.getItem(PORTFOLIOS_KEY);
    if (!raw) {
      const initMap = { [studentId]: { ...INITIAL_PORTFOLIO, studentId } };
      localStorage.setItem(PORTFOLIOS_KEY, JSON.stringify(initMap));
      return { ...INITIAL_PORTFOLIO, studentId };
    }
    const map = JSON.parse(raw);
    if (map[studentId]) {
      const p = map[studentId];
      return {
        studentId,
        skills: Array.isArray(p.skills) ? p.skills : INITIAL_PORTFOLIO.skills,
        projects: Array.isArray(p.projects) ? p.projects : INITIAL_PORTFOLIO.projects,
      };
    }
    return { ...INITIAL_PORTFOLIO, studentId };
  } catch (err) {
    return { ...INITIAL_PORTFOLIO, studentId };
  }
}

export function saveStudentPortfolio(portfolio: StudentPortfolio): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(PORTFOLIOS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[portfolio.studentId] = portfolio;
    localStorage.setItem(PORTFOLIOS_KEY, JSON.stringify(map));
  } catch (err) {}
}

export function addSkillToPortfolio(studentId: string, skill: string): StudentPortfolio {
  const p = getStudentPortfolio(studentId);
  const clean = skill.trim();
  if (!clean || p.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) return p;
  const updated = { ...p, skills: [...p.skills, clean] };
  saveStudentPortfolio(updated);
  return updated;
}

export function removeSkillFromPortfolio(studentId: string, skill: string): StudentPortfolio {
  const p = getStudentPortfolio(studentId);
  const updated = { ...p, skills: p.skills.filter((s) => s.toLowerCase() !== skill.toLowerCase()) };
  saveStudentPortfolio(updated);
  return updated;
}

export function addProjectToPortfolio(studentId: string, project: Omit<ProjectArtifact, 'id'>): StudentPortfolio {
  const p = getStudentPortfolio(studentId);
  const newProj: ProjectArtifact = {
    ...project,
    id: `proj-${Date.now()}`,
  };
  const updated = {
    ...p,
    projects: [newProj, ...(p.projects || [])],
  };
  saveStudentPortfolio(updated);
  return updated;
}

export function deleteProjectFromPortfolio(studentId: string, projectId: string): StudentPortfolio {
  const p = getStudentPortfolio(studentId);
  const updated = {
    ...p,
    projects: (p.projects || []).filter((proj) => proj.id !== projectId),
  };
  saveStudentPortfolio(updated);
  return updated;
}

export function formatGHS(min: number, max: number): string {
  return `GHS ${Number(min || 0).toLocaleString()} – GHS ${Number(max || 0).toLocaleString()}`;
}