export type UserRole = 'student' | 'staff' | 'coordinator' | 'admin' | string;

export type ClearanceDesk =
  | 'finance'
  | 'academic'
  | 'student_affairs'
  | 'FINANCE'
  | 'ACADEMIC'
  | 'STUDENT_AFFAIRS'
  | string;

export type ClearanceStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'under_review'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'UNDER_REVIEW'
  | string;

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  student_id?: string;
  programme?: string;
  assigned_desk?: ClearanceDesk;
  status?: string;
  created_at?: string;
}

// Aliases for compatibility across components
export type Profile = UserProfile;
export type PresetAccount = UserProfile;

export interface ClearanceRecord {
  id: string;
  student_id: string;
  student_name?: string;
  desk: ClearanceDesk;
  status: ClearanceStatus;
  officer_id?: string;
  officer_name?: string;
  signed_by?: string;
  signed_at?: string;
  comments?: string;
  remarks?: string;
  appeal_text?: string;
  created_at?: string;
  updated_at?: string;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  description: string;
  required_skills: string[];
  skills?: string[]; // Alias for compatibility
  posted_by: string;
  deadline: string;
  contact_email?: string;
  created_at: string;
}

export type JobRole = JobPosting;

export interface AppealRecord {
  id: string;
  student_id: string;
  student_name: string;
  desk: ClearanceDesk;
  reason: string;
  status: 'pending' | 'reviewed' | 'resolved' | string;
  created_at: string;
}

export interface ProjectArtifact {
  id: string;
  tier: 'tier1' | 'tier2' | 'tier3' | 'tier4' | string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl: string;
  liveDemoUrl: string;
  architectureSummary: string;
}