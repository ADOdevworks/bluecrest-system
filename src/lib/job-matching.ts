// Discrete Mathematical Matching Engine & Industry Registry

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
}

export interface PortfolioProject {
  title: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  role: string;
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

// Verified Ghanaian Tech Ecosystem Job Openings
export const GHANA_TECH_JOBS: JobOpening[] = [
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
  },
];

// Portfolios mapped to student IDs
export const STUDENT_PORTFOLIOS: Record<string, StudentPortfolioData> = {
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
        title: 'ExitFlow: Autonomous Clearance & Portfolio System',
        role: 'Sole Lead Architect & Full-Stack Developer',
        technologies: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Discrete Math (Jaccard)', 'Web Broadcast API'],
        description:
          'Institutional graduate departure and credential verification platform eliminating 5-stage paper routing with sub-50ms synchrony and automated clearance certificates.',
        liveUrl: 'https://bluecrest-exitflow.vercel.app',
        githubUrl: 'https://github.com/ADOdevworks/bluecrest-system',
      },
      {
        title: 'Accra HealthConnect Telemedicine Portal',
        role: 'Frontend & API Integration Engineer',
        technologies: ['React', 'Node.js', 'PostgreSQL', 'TailwindCSS'],
        description:
          'Remote healthcare booking and real-time consultation appointment scheduler engineered for polyclinics in Greater Accra.',
        githubUrl: 'https://github.com/ADOdevworks',
      },
      {
        title: 'AgriMarket Ghana Price Intelligence Platform',
        role: 'Full-Stack Developer',
        technologies: ['TypeScript', 'Next.js', 'REST APIs', 'Chart.js'],
        description:
          'Wholesale commodity price aggregation dashboard empowering peri-urban farmers to compare market rates across 16 Ghanaian regions.',
        githubUrl: 'https://github.com/ADOdevworks',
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

// Fallback portfolio generator for newly registered students
export function getOrCreatePortfolio(studentId: string, fullName: string, programme: string): StudentPortfolioData {
  if (STUDENT_PORTFOLIOS[studentId]) {
    return STUDENT_PORTFOLIOS[studentId];
  }

  return {
    studentId,
    headline: `${programme} Graduate | Technology Innovator`,
    summary: `Graduating candidate from BlueCrest University College Ghana. Prepared with comprehensive academic training in modern computing paradigms, enterprise software engineering, and industry-standard workflows.`,
    verifiedSkills: ['React', 'TypeScript', 'Node.js', 'REST APIs', 'Git', 'PostgreSQL'],
    projects: [
      {
        title: `${programme} Undergraduate Capstone Project`,
        role: 'Lead Developer & Researcher',
        technologies: ['TypeScript', 'React', 'SQL', 'Git'],
        description:
          'Comprehensive final-year technological solution addressing institutional and enterprise operational requirements.',
        githubUrl: 'https://github.com',
      },
    ],
    certifications: ['BlueCrest University College BSc Candidate Completion'],
    academicHonors: ['Class of 2025 Finalist', 'Departmental Good Standing'],
  };
}

// Discrete Mathematics: Jaccard Similarity and Gap Calculation
export interface MatchAnalysis {
  job: JobOpening;
  intersection: string[];
  missingSkills: string[];
  matchPercent: number;
}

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

export function rankJobsForCandidate(candidateSkills: string[]): MatchAnalysis[] {
  const matches = GHANA_TECH_JOBS.map((job) => calculateCandidateMatch(candidateSkills, job));
  // Sort descending by match percentage
  return matches.sort((a, b) => b.matchPercent - a.matchPercent);
}