import { useMemo } from 'react';
import { db } from '@/lib/instant';
import type { ConversationWithMessages } from '@/lib/instant';

export function useConversation(conversationId: string | undefined) {
  const { isLoading, error, data } = db.useQuery(
    conversationId
      ? {
          conversations: {
            $: { where: { id: conversationId } },
            messages: { attachments: {} },
          },
        }
      : null,
  );

  const conversation = (data?.conversations?.[0] ?? null) as ConversationWithMessages | null;

  const messages = useMemo(() => {
    const list = conversation?.messages ?? [];
    return [...list].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
  }, [conversation]);

  return { conversation, messages, isLoading, error };
}
