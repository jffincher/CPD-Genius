import { ActivityType, Category } from '../types';

export interface ParsedActivity {
  title?: string;
  date?: string;
  durationMinutes?: number;
  category?: Category;
  type?: ActivityType;
  description?: string;
}

const isValidCategory = (value: unknown): value is Category =>
  typeof value === 'string' && Object.values(Category).includes(value as Category);

const isValidActivityType = (value: unknown): value is ActivityType =>
  typeof value === 'string' && Object.values(ActivityType).includes(value as ActivityType);

export const parseRawActivity = async (text: string): Promise<ParsedActivity | null> => {
  const response = await fetch('/api/gemini/parse-activity', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || 'Failed to parse activity.');
  }

  return {
    title: typeof data?.title === 'string' ? data.title : undefined,
    date: typeof data?.date === 'string' ? data.date : undefined,
    durationMinutes:
      typeof data?.durationMinutes === 'number' && Number.isFinite(data.durationMinutes)
        ? data.durationMinutes
        : undefined,
    category: isValidCategory(data?.category) ? data.category : undefined,
    type: isValidActivityType(data?.type) ? data.type : undefined,
    description: typeof data?.description === 'string' ? data.description : undefined,
  };
};

export const generateReflection = async (entryData: {
  title: string;
  category: string;
  type: string;
  description: string;
}): Promise<string> => {
  const response = await fetch('/api/gemini/generate-reflection', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entryData),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || 'Failed to generate reflection.');
  }

  return typeof data?.reflection === 'string' ? data.reflection : '';
};