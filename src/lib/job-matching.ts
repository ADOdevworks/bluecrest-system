'use client';

export interface JobOpening {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Contract' | 'Graduate Trainee' | 'Remote';
  salaryRangeGHS: string;
  deadline: string;
  requiredSkills: string[];
  description: string;
  department: string;
  postedBy?: string;
  postedAt?: string;
}

export interface PortfolioProject {
  id?: string;
  title: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  role: string;
  createdAt?: string;
}

export interface StudentPortfolioData {
  studentId: string;
  headline: string;
  summary: string;
  verifiedSkills: string[];
  projects: PortfolioProject[];
  certifications: string[];
  academicHonors: string[];
}

export interface MatchAnalysis {
  job: JobOpening;
  intersection: string[];
  missingSkills: string[];
  matchPercent: number;
}

// Default Seed Job Openings across the Accra Tech Corridor
export const DEFAULT_GHANA_TECH_JOBS: JobOpening[] = [
  {
    id: 'job-hubtel-01',
    title: 'Associate Full-Stack Software Engineer',
    company: 'Hubtel Ghana',
    location: 'Kokomlemle, Accra',
    type: 'Full-time',
    salaryRangeGHS: 'GHS 6,500 - 8,500 / mo',
    deadline: '2025-06-30',
    requiredSkills: ['React', 'TypeScript', 'Next.js', 'Node.js', 'PostgreSQL', 'REST APIs', 'Git'],
    description:
      'Join the digital payments and commerce engineering team building merchant checkout infrastructure across West Africa.',
    department: 'Engineering & Payments',
    postedBy: 'Prof. Kwame Boateng (Alumni Office)',
    postedAt: '2025-05-10',
  },
  {
    id: 'job-zeepay-02',
    title: 'Fintech Mobile & Web Developer',
    company: 'Zeepay Ghana',
    location: 'Cantonments, Accra',
    type: 'Full-time',
    salaryRangeGHS: 'GHS 7,000 - 9,200 / mo',
    deadline: '2025-06-15',
    requiredSkills: ['TypeScript', 'React Native', 'Node.js', 'PostgreSQL', 'Security / Auth', 'Docker'],
    description:
      'Deliver cross-border mobile money remittance interfaces and high-availability settlement web applications.',
    department: 'Core Financial Systems',
    postedBy: 'Prof. Kwame Boateng (Alumni Office)',
    postedAt: '2025-05-11',
  },
  {
    id: 'job-mtn-03',
    title: 'Graduate Cloud & DevOps Trainee',
    company: 'MTN Ghana (Ayoba Ecosystem)',
    location: 'Ridge, Accra',
    type: 'Graduate Trainee',
    salaryRangeGHS: 'GHS 5,800 - 7,200 / mo',
    deadline: '2025-07-01',
    requiredSkills: ['Linux', 'Docker', 'Git', 'Cloud Deployment', 'Python', 'Security / Auth'],
    description:
      'Accelerated engineering rotation across cloud infrastructure, automated CI/CD pipelines, and microservice monitoring.',
    department: 'Digital Services & Infrastructure',
    postedBy: 'Prof. Kwame Boateng (Alumni Office)',
    postedAt: '2025-05-12',
  },
  {
    id: 'job-stanbic-04',
    title: 'Frontend Systems Engineer',
    company: 'Stanbic Bank Innovation Centre',
    location: 'Airport City, Accra',
    type: 'Full-time',
    salaryRangeGHS: 'GHS 6,800 - 8,800 / mo',
    deadline: '2025-06-25',
    requiredSkills: ['React', 'TypeScript', 'TailwindCSS', 'REST APIs', 'Git', 'UI/UX Design'],
    description:
      'Build customer onboarding portals, institutional dash interfaces, and enterprise digital banking channels.',
    department: 'Digital Innovation Hub',
    postedBy: 'Prof. Kwame Boateng (Alumni Office)',
    postedAt: '2025-05-12',
  },
  {
    id: 'job-rancard-05',
    title: 'Junior Backend Software Engineer',
    company: 'Rancard Solutions',
    location: 'Roman Ridge, Accra',
    type: 'Full-time',
    salaryRangeGHS: 'GHS 6,000 - 7,800 / mo',
    deadline: '2025-06-20',
    requiredSkills: ['Node.js', 'PostgreSQL', 'REST APIs', 'Git', 'Docker', 'Python'],
    description:
      'Scale conversational AI platforms and multi-carrier SMS/voice telco integrations across sub-Saharan Africa.',
    department: 'Platform Architecture',
    postedBy: 'Prof. Kwame Boateng (Alumni Office)',
    postedAt: '2025-05-13',
  },
  {
    id: 'job-expresspay-06',
    title: 'Security & Systems Analyst',
    company: 'expressPay Ghana',
    location: 'Osu, Accra',
    type: 'Full-time',
    salaryRangeGHS: 'GHS 6,500 - 8,200 / mo',
    deadline: '2025-06-28',
    requiredSkills: ['Security / Auth', 'PostgreSQL', 'Linux', 'REST APIs', 'Git'],
    description:
      'Audit PCI-DSS payment gateways, manage institutional authentication protocols, and enforce data privacy standards.',
    department: 'Information Security & Compliance',
    postedBy: 'Prof. Kwame Boateng (Alumni Office)',
    postedAt: '2025-05-13',
  },
];

// Seed Portfolio for Derrick Ayornu
export const DEFAULT_STUDENT_PORTFOLIOS: Record<string, StudentPortfolioData> = {
  '300622032480': {
    studentId: '300622032480',
    headline: 'Full-Stack Software Engineer & Distributed Systems Enthusiast',
    summary:
      'Final-year BSc Information Technology undergraduate with First Class Honours standing at BlueCrest University College Ghana. Creator of ExitFlow, an autonomous exit clearance and graduate portfolio verification architecture powered by modern web technologies and discrete mathematical competency matching.',
    verifiedSkills: [
      'React',
      'TypeScript',
      'Next.js',
      'Node.js',
      'TailwindCSS',
      'PostgreSQL',
      'REST APIs',
      'Git',
      'Security / Auth',
      'Cloud Deployment',
      'UI/UX Design',
    ],
    projects: [
      {
        id: 'proj-1',
        title: 'ExitFlow: Autonomous Clearance & Portfolio System',
        role: 'Lead Architect & Full-Stack Developer',
        technologies: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Discrete Math (Jaccard)', 'Web Broadcast API'],
        description:
          'Institutional graduate departure and credential verification platform eliminating 5-stage paper routing with sub-50ms synchrony and automated clearance certificates.',
        liveUrl: 'https://bluecrest-exitflow.vercel.app',
        githubUrl: 'https://github.com/ADOdevworks/bluecrest-system',
        createdAt: '2025-05-01',
      },
      {
        id: 'proj-2',
        title: 'Accra HealthConnect Telemedicine Portal',
        role: 'Frontend & API Integration Engineer',
        technologies: ['React', 'Node.js', 'PostgreSQL', 'TailwindCSS'],
        description:
          'Remote healthcare booking and real-time consultation appointment scheduler engineered for polyclinics in Greater Accra.',
        githubUrl: 'https://github.com/ADOdevworks',
        createdAt: '2024-11-15',
      },
      {
        id: 'proj-3',
        title: 'AgriMarket Ghana Price Intelligence Platform',
        role: 'Full-Stack Developer',
        technologies: ['TypeScript', 'Next.js', 'REST APIs', 'Chart.js'],
        description:
          'Wholesale commodity price aggregation dashboard empowering peri-urban farmers to compare market rates across 16 Ghanaian regions.',
        githubUrl: 'https://github.com/ADOdevworks',
        createdAt: '2024-08-20',
      },
    ],
    certifications: [
      'AWS Certified Cloud Practitioner (2024)',
      'Meta Professional Frontend Developer Certificate',
      'BlueCrest Academic Dean’s Honour Roll (Semesters 1 - 7)',
    ],
    academicHonors: [
      'Cumulative GPA: 3.88 / 4.00 (First Class Honours)',
      'Valedictory Candidate - BSc Information Technology Class of 2025',
      'Best Capstone System Innovation Award Nominee',
    ],
  },
};

const STORAGE_KEY_JOBS = 'bcuc_jobs_master_v6';
const STORAGE_KEY_PORTFOLIOS = 'bcuc_portfolios_master_v6';
const SYNC_CHANNEL_NAME = 'bcuc_exitflow_sync';

// Broadcast changes to any open tabs
function triggerBroadcastSync() {
  if (typeof window === 'undefined') return;
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.postMessage({ type: 'SYNC_JOBS_AND_PORTFOLIO', timestamp: Date.now() });
    channel.close();
  } catch {}
}

// ==================== JOBS MANAGEMENT ====================

export function getStoredJobs(): JobOpening[] {
  if (typeof window === 'undefined') return DEFAULT_GHANA_TECH_JOBS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_JOBS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(DEFAULT_GHANA_TECH_JOBS));
      return DEFAULT_GHANA_TECH_JOBS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(DEFAULT_GHANA_TECH_JOBS));
      return DEFAULT_GHANA_TECH_JOBS;
    }
    return parsed;
  } catch {
    return DEFAULT_GHANA_TECH_JOBS;
  }
}

export function addJobOpening(
  newJobData: Omit<JobOpening, 'id' | 'postedAt'>
): JobOpening {
  const currentJobs = getStoredJobs();
  const id = `job-${Date.now().toString().slice(-6)}`;
  const postedAt = new Date().toISOString().slice(0, 10);

  const fullJob: JobOpening = {
    ...newJobData,
    id,
    postedAt,
    postedBy: newJobData.postedBy || 'Prof. Kwame Boateng (Alumni Office)',
  };

  const updated = [fullJob, ...currentJobs];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(updated));
      triggerBroadcastSync();
    } catch {}
  }
  return fullJob;
}

export function deleteJobOpening(jobId: string): void {
  const currentJobs = getStoredJobs();
  const filtered = currentJobs.filter((j) => j.id !== jobId);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(filtered));
      triggerBroadcastSync();
    } catch {}
  }
}

export function resetJobsToDefault(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(DEFAULT_GHANA_TECH_JOBS));
    triggerBroadcastSync();
  } catch {}
}

// ==================== PORTFOLIO MANAGEMENT ====================

function getAllStoredPortfolios(): Record<string, StudentPortfolioData> {
  if (typeof window === 'undefined') return DEFAULT_STUDENT_PORTFOLIOS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PORTFOLIOS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_PORTFOLIOS, JSON.stringify(DEFAULT_STUDENT_PORTFOLIOS));
      return DEFAULT_STUDENT_PORTFOLIOS;
    }
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : DEFAULT_STUDENT_PORTFOLIOS;
  } catch {
    return DEFAULT_STUDENT_PORTFOLIOS;
  }
}

export function getOrCreatePortfolio(
  studentId: string,
  fullName: string,
  programme: string
): StudentPortfolioData {
  const portfolios = getAllStoredPortfolios();

  if (portfolios[studentId]) {
    return portfolios[studentId];
  }

  // Generate fallback portfolio for newly registered candidates
  const fallback: StudentPortfolioData = {
    studentId,
    headline: `${programme} Graduate | Technology Innovator`,
    summary: `Graduating candidate from BlueCrest University College Ghana. Prepared with comprehensive academic training in modern computing paradigms, enterprise software engineering, and industry-standard workflows.`,
    verifiedSkills: ['React', 'TypeScript', 'Node.js', 'REST APIs', 'Git', 'PostgreSQL'],
    projects: [
      {
        id: `proj-${Date.now()}`,
        title: `${programme} Undergraduate Capstone System`,
        role: 'Lead Developer & Researcher',
        technologies: ['TypeScript', 'React', 'SQL', 'Git'],
        description:
          'Comprehensive final-year technological solution addressing institutional and enterprise operational requirements.',
        githubUrl: 'https://github.com',
        createdAt: new Date().toISOString().slice(0, 10),
      },
    ],
    certifications: ['BlueCrest University College BSc Candidate Completion'],
    academicHonors: ['Class of 2025 Finalist', 'Departmental Good Standing'],
  };

  portfolios[studentId] = fallback;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_PORTFOLIOS, JSON.stringify(portfolios));
    } catch {}
  }
  return fallback;
}

export function savePortfolio(portfolio: StudentPortfolioData): void {
  const all = getAllStoredPortfolios();
  all[portfolio.studentId] = portfolio;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_PORTFOLIOS, JSON.stringify(all));
      triggerBroadcastSync();
    } catch {}
  }
}

export function addSkillToPortfolio(studentId: string, skill: string): StudentPortfolioData | null {
  const all = getAllStoredPortfolios();
  const current = all[studentId];
  if (!current) return null;

  const trimmed = skill.trim();
  if (!trimmed) return current;

  // Prevent duplicate skills (case-insensitive)
  const alreadyExists = current.verifiedSkills.some(
    (s) => s.toLowerCase() === trimmed.toLowerCase()
  );

  if (!alreadyExists) {
    current.verifiedSkills.push(trimmed);
    all[studentId] = current;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_PORTFOLIOS, JSON.stringify(all));
        triggerBroadcastSync();
      } catch {}
    }
  }

  return current;
}

export function removeSkillFromPortfolio(studentId: string, skill: string): StudentPortfolioData | null {
  const all = getAllStoredPortfolios();
  const current = all[studentId];
  if (!current) return null;

  current.verifiedSkills = current.verifiedSkills.filter(
    (s) => s.toLowerCase() !== skill.toLowerCase()
  );

  all[studentId] = current;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_PORTFOLIOS, JSON.stringify(all));
      triggerBroadcastSync();
    } catch {}
  }

  return current;
}

export function addProjectToPortfolio(
  studentId: string,
  project: Omit<PortfolioProject, 'id' | 'createdAt'>
): StudentPortfolioData | null {
  const all = getAllStoredPortfolios();
  const current = all[studentId];
  if (!current) return null;

  const newProj: PortfolioProject = {
    ...project,
    id: `proj-${Date.now()}`,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  current.projects.unshift(newProj);
  all[studentId] = current;

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_PORTFOLIOS, JSON.stringify(all));
      triggerBroadcastSync();
    } catch {}
  }

  return current;
}

export function deleteProjectFromPortfolio(
  studentId: string,
  projectId: string
): StudentPortfolioData | null {
  const all = getAllStoredPortfolios();
  const current = all[studentId];
  if (!current) return null;

  current.projects = current.projects.filter((p) => p.id !== projectId);
  all[studentId] = current;

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_PORTFOLIOS, JSON.stringify(all));
      triggerBroadcastSync();
    } catch {}
  }

  return current;
}

// ==================== DISCRETE JACCARD MATHEMATICS ====================

export function calculateCandidateMatch(
  candidateSkills: string[],
  job: JobOpening
): MatchAnalysis {
  const normalizedCandidate = candidateSkills.map((s) => s.trim().toLowerCase());
  const intersection: string[] = [];
  const missingSkills: string[] = [];

  job.requiredSkills.forEach((req) => {
    const isMatched = normalizedCandidate.includes(req.trim().toLowerCase());
    if (isMatched) {
      intersection.push(req);
    } else {
      missingSkills.push(req);
    }
  });

  // Jaccard Formulation: S = (|C ∩ R| / |R|) * 100%
  const totalRequired = job.requiredSkills.length;
  const matchPercent = totalRequired > 0 ? Math.round((intersection.length / totalRequired) * 100) : 0;

  return {
    job,
    intersection,
    missingSkills,
    matchPercent,
  };
}

export function rankJobsForCandidate(
  candidateSkills: string[],
  jobsList?: JobOpening[]
): MatchAnalysis[] {
  const sourceJobs = jobsList || getStoredJobs();
  const matches = sourceJobs.map((job) => calculateCandidateMatch(candidateSkills, job));
  // Sort descending by match percentage
  return matches.sort((a, b) => b.matchPercent - a.matchPercent);
}