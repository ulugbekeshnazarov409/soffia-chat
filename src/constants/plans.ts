import type { Plan } from '@/types';

export interface PlanDefinition {
  id: Plan;
  nameKey: string;
  priceKey: string;
  highlight?: boolean;
  featureKeys: string[];
  limits: {
    messagesPerDay: number;
    documentsPerMonth: number;
    maxFileSizeMb: number;
    advancedModels: boolean;
  };
}

export const PLANS: PlanDefinition[] = [
  {
    id: 'free',
    nameKey: 'plans.free',
    priceKey: 'plans.freePrice',
    featureKeys: [
      'plans.freeFeature1',
      'plans.freeFeature2',
      'plans.freeFeature3',
    ],
    limits: {
      messagesPerDay: 30,
      documentsPerMonth: 5,
      maxFileSizeMb: 5,
      advancedModels: false,
    },
  },
  {
    id: 'pro',
    nameKey: 'plans.pro',
    priceKey: 'plans.proPrice',
    highlight: true,
    featureKeys: [
      'plans.proFeature1',
      'plans.proFeature2',
      'plans.proFeature3',
      'plans.proFeature4',
    ],
    limits: {
      messagesPerDay: 300,
      documentsPerMonth: 50,
      maxFileSizeMb: 25,
      advancedModels: true,
    },
  },
  {
    id: 'premium',
    nameKey: 'plans.premium',
    priceKey: 'plans.premiumPrice',
    featureKeys: [
      'plans.premiumFeature1',
      'plans.premiumFeature2',
      'plans.premiumFeature3',
      'plans.premiumFeature4',
    ],
    limits: {
      messagesPerDay: -1,
      documentsPerMonth: -1,
      maxFileSizeMb: 100,
      advancedModels: true,
    },
  },
];

export const PLAN_MAP: Record<Plan, PlanDefinition> = Object.fromEntries(
  PLANS.map((p) => [p.id, p]),
) as Record<Plan, PlanDefinition>;
