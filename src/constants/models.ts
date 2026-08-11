import type { ModelKey } from '@/types';

export interface SoffiaModel {
  key: ModelKey;
  nameKey: string;
  descriptionKey: string;
  badge?: string;
}

export const SOFFIA_MODELS: SoffiaModel[] = [
  {
    key: 'standard',
    nameKey: 'models.standard',
    descriptionKey: 'models.standardDescription',
  },
  {
    key: 'academic',
    nameKey: 'models.academic',
    descriptionKey: 'models.academicDescription',
  },
  {
    key: 'pro',
    nameKey: 'models.pro',
    descriptionKey: 'models.proDescription',
    badge: 'models.proBadge',
  },
];

export const DEFAULT_MODEL: ModelKey = 'standard';

export const SYSTEM_PROMPTS: Record<ModelKey, string> = {
  standard:
    'You are Soffia, a helpful academic assistant. Answer clearly and structure responses with markdown when useful.',
  academic:
    'You are Soffia in Academic mode. Provide rigorous, citation-aware academic answers, define terms precisely, and prefer formal structure (headings, lists, references).',
  pro:
    'You are Soffia Pro. Deliver deep, exhaustive academic work: detailed analysis, methodology, and comprehensive coverage. Use markdown structure.',
};
