export enum Category {
  TECHNICAL = 'Technical Skill',
  SOFT_SKILL = 'Soft Skill',
  LEADERSHIP = 'Leadership',
  ETHICS = 'Ethics & Compliance',
  MENTORING = 'Mentoring',
  OTHER = 'Other'
}

export enum ActivityType {
  COURSE = 'Course/Workshop',
  READING = 'Reading',
  CONFERENCE = 'Conference',
  PROJECT = 'Project Work',
  VOLUNTEERING = 'Volunteering',
  WEBINAR = 'Webinar'
}

export interface CPDEntry {
  id: string;
  title: string;
  date: string; // ISO Date string YYYY-MM-DD
  durationMinutes: number;
  category: Category;
  type: ActivityType;
  description: string;
  reflection?: string; // AI generated or user added
  createdAt: number;
}

export interface UserGoal {
  targetHours: number;
  periodStart: string;
  periodEnd: string;
}

export type InstitutionSector = 'engineering' | 'medical';

export interface Institution {
  id: string;
  acronym: string;
  name: string;
  sector: InstitutionSector;
  region: string;
  annualTargetHours: number;
  cpdUnit: 'hours' | 'credits' | 'PDH';
  cycleLength: string;
  framework: string;
  accentHex: string;
  requirements: string[];
  declarationText: string;
  website: string;
}

export interface UserProfile {
  institutionId: string;
  memberName: string;
  membershipNumber: string;
  roleTitle: string;
}

export type ViewState = 'dashboard' | 'list' | 'add' | 'edit' | 'institution';