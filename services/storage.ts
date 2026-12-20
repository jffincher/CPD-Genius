import { CPDEntry, UserGoal, UserProfile } from '../types';

const STORAGE_KEY_ENTRIES = 'cpd_genius_entries';
const STORAGE_KEY_GOAL = 'cpd_genius_goal';
const STORAGE_KEY_PROFILE = 'cpd_genius_profile';

export const getEntries = (): CPDEntry[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_ENTRIES);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load entries", e);
    return [];
  }
};

export const saveEntries = (entries: CPDEntry[]) => {
  localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(entries));
};

export const getGoal = (): UserGoal => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_GOAL);
    return data ? JSON.parse(data) : { targetHours: 30, periodStart: new Date().getFullYear() + '-01-01', periodEnd: new Date().getFullYear() + '-12-31' };
  } catch (e) {
    return { targetHours: 30, periodStart: new Date().getFullYear() + '-01-01', periodEnd: new Date().getFullYear() + '-12-31' };
  }
};

export const saveGoal = (goal: UserGoal) => {
  localStorage.setItem(STORAGE_KEY_GOAL, JSON.stringify(goal));
};

const DEFAULT_PROFILE: UserProfile = {
  institutionId: '',
  memberName: '',
  membershipNumber: '',
  roleTitle: '',
};

export const getProfile = (): UserProfile => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PROFILE);
    return data ? { ...DEFAULT_PROFILE, ...JSON.parse(data) } : DEFAULT_PROFILE;
  } catch (e) {
    console.error("Failed to load profile", e);
    return DEFAULT_PROFILE;
  }
};

export const saveProfile = (profile: UserProfile) => {
  localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
};