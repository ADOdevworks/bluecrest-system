import { createClient } from '@supabase/supabase-js';
import { 
  UserProfile, 
  ClearanceRecord, 
  ClearanceDesk, 
  ClearanceStatus,
  JobPosting,
  JobRole
} from '@/types/database';

export type { UserProfile, ClearanceRecord, ClearanceDesk, ClearanceStatus, JobPosting, JobRole };
export type Profile = UserProfile;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const isSupabaseConfigured = () => {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL !== undefined &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== '' &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co'
  );
};

export const PRESET_ACCOUNTS: UserProfile[] = [
  {
    id: 'staff_finance',
    email: 'finance@bluecrest.edu.gh',
    full_name: 'Mrs. Linda Mensah',
    role: 'staff',
    assigned_desk: 'finance',
    status: 'active'
  },
  {
    id: 'staff_academic',
    email: 'academic@bluecrest.edu.gh',
    full_name: 'Mr. Godson',
    role: 'staff',
    assigned_desk: 'academic',
    status: 'active'
  },
  {
    id: 'staff_affairs',
    email: 'affairs@bluecrest.edu.gh',
    full_name: 'Dr. Samuel Quaye',
    role: 'staff',
    assigned_desk: 'student_affairs',
    status: 'active'
  },
  {
    id: 'coord_main',
    email: 'coordinator@bluecrest.edu.gh',
    full_name: 'Prof. Kwame Boateng',
    role: 'coordinator',
    status: 'active'
  },
  {
    id: 'student_main',
    email: 'derrick@bluecrest.edu.gh',
    full_name: 'Ayornu Derrick Otu',
    role: 'student',
    student_id: '300622032480',
    programme: 'BSc Information Technology',
    status: 'enrolled'
  }
];

export const DEFAULT_JOB_ROLES: JobPosting[] = [
  {
    id: 'job-1',
    title: 'Junior Full-Stack Software Engineer',
    company: 'Hubtel Ghana Ltd',
    location: 'Accra, Greater Accra (Hybrid)',
    type: 'Full-time',
    description: 'Developing high-throughput fintech APIs and responsive portals with Next.js and Node.js.',
    required_skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Git'],
    skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Git'],
    posted_by: 'coordinator@bluecrest.edu.gh',
    deadline: '2025-05-30',
    contact_email: 'careers@hubtel.com',
    created_at: new Date().toISOString()
  },
  {
    id: 'job-2',
    title: 'Cloud DevOps & Systems Associate',
    company: 'AmaliTech Ghana',
    location: 'Takoradi / Remote',
    type: 'Full-time',
    description: 'Automating continuous integration, Docker container delivery, and AWS infrastructure.',
    required_skills: ['Docker', 'CI/CD', 'Git', 'PostgreSQL', 'Linux', 'AWS'],
    skills: ['Docker', 'CI/CD', 'Git', 'PostgreSQL', 'Linux', 'AWS'],
    posted_by: 'coordinator@bluecrest.edu.gh',
    deadline: '2025-06-15',
    contact_email: 'recruitment@amalitech.org',
    created_at: new Date().toISOString()
  },
  {
    id: 'job-3',
    title: 'Database & Security Administrator',
    company: 'Ecobank Transnational eProcess',
    location: 'Accra Digital Centre',
    type: 'Contract',
    description: 'Enforcing Row Level Security (RLS), ACID data integrity, and backup retention protocols.',
    required_skills: ['PostgreSQL', 'SQL Constraints', 'Supabase RLS', 'Database Security', 'Node.js'],
    skills: ['PostgreSQL', 'SQL Constraints', 'Supabase RLS', 'Database Security', 'Node.js'],
    posted_by: 'coordinator@bluecrest.edu.gh',
    deadline: '2025-06-01',
    contact_email: 'techcareers@ecobank.com',
    created_at: new Date().toISOString()
  },
  {
    id: 'job-4',
    title: 'Frontend UI/UX Systems Architect',
    company: 'ExpressPay Ghana',
    location: 'Airport Residential Area, Accra',
    type: 'Full-time',
    description: 'Building modern interfaces with Tailwind CSS and Next.js App Router.',
    required_skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Responsive UI', 'Figma'],
    skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Responsive UI', 'Figma'],
    posted_by: 'coordinator@bluecrest.edu.gh',
    deadline: '2025-05-20',
    contact_email: 'jobs@expresspaygh.com',
    created_at: new Date().toISOString()
  }
];

export const getCurrentUserSession = (): UserProfile | null => {
  if (typeof window === 'undefined') return null;
  const session = localStorage.getItem('bcuc_current_session');
  return session ? JSON.parse(session) : PRESET_ACCOUNTS[4];
};

export const getCurrentUserProfile = getCurrentUserSession;
export const getDemoSession = getCurrentUserSession;

export const setCurrentUserSession = (user: UserProfile) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('bcuc_current_session', JSON.stringify(user));
  }
};

export const logoutUser = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('bcuc_current_session');
  }
};

const MASTER_CLEARANCE_KEY = 'bcuc_clearance_master_v3';

export const getStoredClearanceData = (): any => {
  if (typeof window === 'undefined') {
    return {
      profile: PRESET_ACCOUNTS[4],
      clearances: []
    };
  }

  const stored = localStorage.getItem(MASTER_CLEARANCE_KEY);
  let clearances: ClearanceRecord[] = stored ? JSON.parse(stored) : [];

  if (clearances.length === 0) {
    clearances = [
      {
        id: 'rec_1',
        student_id: '300622032480',
        student_name: 'Ayornu Derrick Otu',
        desk: 'finance',
        status: 'pending',
        updated_at: new Date().toISOString()
      },
      {
        id: 'rec_2',
        student_id: '300622032480',
        student_name: 'Ayornu Derrick Otu',
        desk: 'academic',
        status: 'pending',
        updated_at: new Date().toISOString()
      },
      {
        id: 'rec_3',
        student_id: '300622032480',
        student_name: 'Ayornu Derrick Otu',
        desk: 'student_affairs',
        status: 'pending',
        updated_at: new Date().toISOString()
      }
    ];
    localStorage.setItem(MASTER_CLEARANCE_KEY, JSON.stringify(clearances));
  }

  const hybrid: any = [...clearances];
  hybrid.profile = getCurrentUserSession() || PRESET_ACCOUNTS[4];
  hybrid.clearances = clearances;
  return hybrid;
};

export const updateStoredClearanceData = (data: any) => {
  if (typeof window === 'undefined') return;
  const listToSave = Array.isArray(data) ? data : (data.clearances || []);
  localStorage.setItem(MASTER_CLEARANCE_KEY, JSON.stringify(listToSave));
  window.dispatchEvent(new Event('storage'));
};

export const fetchDeskRecords = async (desk?: any, ..._rest: any[]): Promise<ClearanceRecord[]> => {
  const data = getStoredClearanceData();
  const list: ClearanceRecord[] = Array.isArray(data) ? data : data.clearances;
  if (!desk) return list;
  return list.filter(r => String(r.desk).toLowerCase() === String(desk).toLowerCase());
};

export const fetchStudentClearance = async (studentId?: string): Promise<ClearanceRecord[]> => {
  const targetId = studentId || '300622032480';
  const data = getStoredClearanceData();
  const list: ClearanceRecord[] = Array.isArray(data) ? data : data.clearances;
  return list.filter(r => r.student_id === targetId);
};

export const updateClearanceRecord = async (
  recordId: string, 
  updatesOrStatus: any,
  commentsOrRemarks?: string,
  officerId?: string,
  desk?: string
): Promise<boolean> => {
  const data = getStoredClearanceData();
  const list: ClearanceRecord[] = Array.isArray(data) ? data : data.clearances;

  let patch: Partial<ClearanceRecord> = {};
  if (typeof updatesOrStatus === 'object' && updatesOrStatus !== null) {
    patch = updatesOrStatus;
  } else {
    patch = {
      status: updatesOrStatus,
      comments: commentsOrRemarks,
      remarks: commentsOrRemarks,
      officer_id: officerId,
      desk: desk as any
    };
  }

  const updated = list.map(r => 
    r.id === recordId ? { ...r, ...patch, updated_at: new Date().toISOString() } : r
  );

  updateStoredClearanceData(updated);
  return true;
};

export const getPortfolioItems = (studentId?: string): any[] => {
  if (typeof window === 'undefined') return [];
  const key = `bcuc_portfolio_${studentId || '300622032480'}`;
  const stored = localStorage.getItem(key) || localStorage.getItem('bcuc_portfolio_master_v3');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return parsed.projects || [];
    } catch {
      return [];
    }
  }
  return [];
};

export const calculateSkillMatch = (studentSkills: string[], requiredSkills: string[]) => {
  if (!requiredSkills || requiredSkills.length === 0) {
    return { matchPercentage: 100, matchedSkills: [], missingSkills: [] };
  }
  const normalized = (studentSkills || []).map(s => String(s).toLowerCase().trim());
  const matched = requiredSkills.filter(req => normalized.includes(String(req).toLowerCase().trim()));
  const missing = requiredSkills.filter(req => !normalized.includes(String(req).toLowerCase().trim()));
  const matchPercentage = Math.round((matched.length / requiredSkills.length) * 100);
  return { matchPercentage, matchedSkills: matched, missingSkills: missing };
};

export const generateVerificationCode = (studentId?: string, ..._args: any[]): string => {
  const id = studentId || '300622032480';
  return `BCUC-CLR-${id}-2025-VALID`;
};

export const subscribeToClearanceUpdates = (callback: () => void): (() => void) & { unsubscribe: () => void } => {
  const listener = () => callback();
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', listener);
  }
  const unsubscribe = () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', listener);
    }
  };
  return Object.assign(unsubscribe, { unsubscribe });
};