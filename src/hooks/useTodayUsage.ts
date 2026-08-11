import { useMemo } from 'react';
import { db } from '@/lib/instant';
import { monthPrefix, todayKey } from '@/lib/time';
import type { UsageSnapshot } from '@/services/chat';

export function useTodayUsage(): UsageSnapshot | null {
  const { user } = db.useAuth();
  const userId = user?.id ?? null;
  const date = todayKey();

  const { data } = db.useQuery(
    userId ? { usage: { $: { where: { date, 'profile.id': userId } } } } : null,
  );

  return useMemo(() => {
    const row = data?.usage?.[0];
    if (!row) return null;
    return {
      id: row.id,
      generations: row.generations ?? 0,
      messages: row.messages ?? 0,
    };
  }, [data]);
}

export function useMonthlyUsage() {
  const { user } = db.useAuth();
  const userId = user?.id ?? null;
  const prefix = monthPrefix();

  const { data } = db.useQuery(
    userId ? { usage: { $: { where: { 'profile.id': userId } } } } : null,
  );

  return useMemo(() => {
    const rows = data?.usage ?? [];
    let generations = 0;
    let messages = 0;
    for (const row of rows) {
      if (typeof row.date === 'string' && row.date.startsWith(prefix)) {
        generations += row.generations ?? 0;
        messages += row.messages ?? 0;
      }
    }
    return { generations, messages };
  }, [data, prefix]);
}
