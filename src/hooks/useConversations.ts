import { useMemo } from 'react';
import { db } from '@/lib/instant';
import type { Conversation } from '@/lib/instant';

export interface ConversationGroup {
  key: 'today' | 'yesterday' | 'week' | 'older';
  items: Conversation[];
}

export function groupConversations(conversations: Conversation[]): ConversationGroup[] {
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  const groups: Record<ConversationGroup['key'], Conversation[]> = {
    today: [],
    yesterday: [],
    week: [],
    older: [],
  };
  for (const conversation of conversations) {
    const ts = conversation.updatedAt ?? conversation.createdAt ?? 0;
    if (ts >= startOfToday) groups.today.push(conversation);
    else if (ts >= startOfToday - day) groups.yesterday.push(conversation);
    else if (ts >= startOfToday - 7 * day) groups.week.push(conversation);
    else groups.older.push(conversation);
  }
  return (['today', 'yesterday', 'week', 'older'] as const)
    .map((key) => ({
      key,
      items: groups[key].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)),
    }))
    .filter((g) => g.items.length > 0);
}

export function useConversations(opts: { includeArchived?: boolean } = {}) {
  const { user } = db.useAuth();
  const userId = user?.id ?? null;

  const { isLoading, error, data } = db.useQuery(
    userId ? { profiles: { $: { where: { id: userId } }, conversations: {} } } : null,
  );

  const conversations = useMemo(() => {
    const all = data?.profiles?.[0]?.conversations ?? [];
    const filtered = opts.includeArchived ? all : all.filter((c) => !c.archived);
    return [...filtered].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
  }, [data, opts.includeArchived]);

  const groups = useMemo(() => groupConversations(conversations), [conversations]);

  return { conversations, groups, isLoading, error, ready: !isLoading };
}
