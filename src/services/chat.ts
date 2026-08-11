import { db, id } from '@/lib/instant';
import { extractCard, stringifyMeta, titleFromMessage } from '@/lib/text';
import { todayKey } from '@/lib/time';
import { attachmentStorage, type PickedFile } from '@/services/storage';
import {
  AIServiceError,
  isConfigured,
  loadAIConfig,
  streamChatCompletion,
} from '@/services/ai';
import { useUIStore } from '@/store/ui';
import type { AIChatMessage, CardPayload, ConversationCategory, MessageMeta, ModelKey, ToolKind } from '@/types';
import { TOOL_MAP } from '@/constants/tools';

export interface UsageSnapshot {
  id: string;
  generations: number;
  messages: number;
}

const TOOL_KINDS: ToolKind[] = [
  'course-work',
  'presentation',
  'quiz',
  'research-paper',
  'abstract',
  'thesis',
];

function normalizeCard(raw: unknown): CardPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as { kind?: unknown; values?: unknown };
  if (typeof candidate.kind !== 'string') return null;
  if (!TOOL_KINDS.includes(candidate.kind as ToolKind)) return null;
  return {
    kind: candidate.kind as ToolKind,
    values:
      candidate.values && typeof candidate.values === 'object'
        ? (candidate.values as Record<string, string>)
        : undefined,
  };
}

function errorKeyFrom(err: unknown): string {
  if (err instanceof AIServiceError) {
    switch (err.kind) {
      case 'network':
        return 'errors.network';
      case 'timeout':
        return 'errors.timeout';
      case 'auth':
        return 'errors.auth';
      default:
        return 'errors.ai';
    }
  }
  return 'errors.generic';
}

export async function createConversation(opts: {
  profileId: string;
  title?: string;
  category?: ConversationCategory;
  model?: ModelKey;
}): Promise<string> {
  const conversationId = id();
  const now = Date.now();
  await db.transact(
    db.tx.conversations[conversationId]
      .update({
        title: opts.title ?? '',
        category: opts.category ?? 'chat',
        model: opts.model ?? 'standard',
        archived: false,
        favorited: false,
        createdAt: now,
        updatedAt: now,
      })
      .link({ profile: opts.profileId }),
  );
  return conversationId;
}

async function persistUserMessage(opts: {
  conversationId: string;
  content: string;
  attachments: PickedFile[];
  meta?: MessageMeta;
}): Promise<string> {
  const messageId = id();
  const now = Date.now();
  const txs = [
    db.tx.messages[messageId]
      .update({
        role: 'user',
        content: opts.content,
        status: 'ready',
        meta: opts.meta ? stringifyMeta(opts.meta) : '',
        createdAt: now,
      })
      .link({ conversation: opts.conversationId }),
    db.tx.conversations[opts.conversationId].update({ updatedAt: now }),
  ];
  for (const file of opts.attachments) {
    const stored = await attachmentStorage.store(file);
    txs.push(
      (db.tx.attachments as any)[id()]
        .update({
          name: stored.name,
          size: stored.size,
          mimeType: stored.mimeType,
          uri: stored.uri,
          kind: stored.kind,
          status: stored.status,
          createdAt: now,
        })
        .link({ message: messageId }),
    );
  }
  await db.transact(txs as any);
  return messageId;
}

async function persistAssistantError(conversationId: string, code: 'ai-not-configured' | 'ai-failed', detail?: string) {
  await db.transact(
    db.tx.messages[id()]
      .update({
        role: 'assistant',
        content: '',
        status: 'error',
        meta: stringifyMeta({ type: 'error', code, detail } satisfies MessageMeta),
        createdAt: Date.now(),
      })
      .link({ conversation: conversationId }),
  );
}

async function bumpUsage(profileId: string, snapshot: UsageSnapshot | null, inc: { generations: number; messages: number }) {
  const now = Date.now();
  if (snapshot) {
    await db.transact(
      db.tx.usage[snapshot.id].update({
        generations: snapshot.generations + inc.generations,
        messages: snapshot.messages + inc.messages,
        updatedAt: now,
      }),
    );
  } else {
    await db.transact(
      db.tx.usage[id()]
        .update({
          date: todayKey(),
          generations: inc.generations,
          messages: inc.messages,
          updatedAt: now,
        })
        .link({ profile: profileId }),
    );
  }
}

export async function generateAssistantReply(opts: {
  profileId: string;
  conversationId: string;
  model: ModelKey;
  history: AIChatMessage[];
  usage: UsageSnapshot | null;
}): Promise<void> {
  const ui = useUIStore.getState();
  const config = await loadAIConfig();

  if (!isConfigured(config)) {
    await persistAssistantError(opts.conversationId, 'ai-not-configured');
    return;
  }

  ui.startStream(opts.conversationId);
  try {
    const text = await streamChatCompletion({
      config,
      model: opts.model,
      history: opts.history,
      onDelta: (full) => useUIStore.getState().updateStreamText(opts.conversationId, full),
    });

    const cardHit = extractCard(text);
    const card = cardHit ? normalizeCard(cardHit.card) : null;
    const meta: MessageMeta | undefined = card ? { type: 'card', card } : undefined;
    const content = cardHit ? cardHit.text : text;

    await db.transact([
      db.tx.messages[id()]
        .update({
          role: 'assistant',
          content,
          status: 'ready',
          meta: meta ? stringifyMeta(meta) : '',
          createdAt: Date.now(),
        })
        .link({ conversation: opts.conversationId }),
      db.tx.conversations[opts.conversationId].update({ updatedAt: Date.now() }),
    ]);
    await bumpUsage(opts.profileId, opts.usage, { generations: 1, messages: 1 });
    useUIStore.getState().clearStream(opts.conversationId);
  } catch (err) {
    if ((err as Error)?.message === 'aborted') return;
    useUIStore.getState().failStream(opts.conversationId, errorKeyFrom(err));
  }
}

export async function sendMessage(opts: {
  profileId: string;
  conversationId: string;
  content: string;
  model: ModelKey;
  attachments?: PickedFile[];
  history: AIChatMessage[];
  usage: UsageSnapshot | null;
}): Promise<void> {
  const isFirst = opts.history.length === 0;
  await persistUserMessage({
    conversationId: opts.conversationId,
    content: opts.content,
    attachments: opts.attachments ?? [],
  });
  if (isFirst) {
    await db.transact(
      db.tx.conversations[opts.conversationId].update({
        title: titleFromMessage(opts.content),
      }),
    );
  }
  const history = [...opts.history, { role: 'user' as const, content: opts.content }];
  await generateAssistantReply({
    profileId: opts.profileId,
    conversationId: opts.conversationId,
    model: opts.model,
    history,
    usage: opts.usage,
  });
}

export async function startConversationWithMessage(opts: {
  profileId: string;
  content: string;
  model: ModelKey;
  attachments?: PickedFile[];
  category?: ConversationCategory;
  usage: UsageSnapshot | null;
}): Promise<string> {
  const conversationId = await createConversation({
    profileId: opts.profileId,
    title: titleFromMessage(opts.content),
    category: opts.category,
    model: opts.model,
  });
  await persistUserMessage({
    conversationId,
    content: opts.content,
    attachments: opts.attachments ?? [],
  });
  await generateAssistantReply({
    profileId: opts.profileId,
    conversationId,
    model: opts.model,
    history: [{ role: 'user', content: opts.content }],
    usage: opts.usage,
  });
  return conversationId;
}

export async function startToolConversation(opts: {
  profileId: string;
  tool: ToolKind;
  prompt: string;
  params: Record<string, string>;
  model: ModelKey;
  usage: UsageSnapshot | null;
}): Promise<string> {
  const toolDef = TOOL_MAP[opts.tool];
  const conversationId = await createConversation({
    profileId: opts.profileId,
    title: toolDef ? toolDef.kind : opts.tool,
    category: opts.tool,
    model: opts.model,
  });
  await persistUserMessage({
    conversationId,
    content: opts.prompt,
    attachments: [],
    meta: { type: 'tool-request', tool: opts.tool, params: opts.params },
  });
  await generateAssistantReply({
    profileId: opts.profileId,
    conversationId,
    model: opts.model,
    history: [{ role: 'user', content: opts.prompt }],
    usage: opts.usage,
  });
  return conversationId;
}

export async function renameConversation(conversationId: string, title: string) {
  await db.transact(db.tx.conversations[conversationId].update({ title }));
}

export async function deleteConversation(conversationId: string) {
  await db.transact(db.tx.conversations[conversationId].delete());
}

export async function toggleConversationFavorite(conversationId: string, favorited: boolean) {
  await db.transact(db.tx.conversations[conversationId].update({ favorited }));
}

export async function archiveConversation(conversationId: string, archived: boolean) {
  await db.transact(db.tx.conversations[conversationId].update({ archived }));
}

export async function setMessageFeedback(messageId: string, feedback: 'good' | 'bad' | null) {
  await db.transact(db.tx.messages[messageId].update({ feedback: feedback ?? '' }));
}

export async function deleteMessage(messageId: string) {
  await db.transact(db.tx.messages[messageId].delete());
}

export async function saveResponseToLibrary(opts: {
  profileId: string;
  title: string;
  content: string;
  type: string;
}): Promise<string> {
  const documentId = id();
  const now = Date.now();
  await db.transact(
    db.tx.documents[documentId]
      .update({
        title: opts.title,
        type: opts.type,
        content: opts.content,
        favorited: false,
        createdAt: now,
        updatedAt: now,
      })
      .link({ profile: opts.profileId }),
  );
  return documentId;
}

export async function saveToolResultToLibrary(opts: {
  profileId: string;
  conversationId: string;
  messageId: string;
  title: string;
  content: string;
  tool: ToolKind;
}): Promise<string> {
  const documentId = await saveResponseToLibrary({
    profileId: opts.profileId,
    title: opts.title,
    content: opts.content,
    type: opts.tool,
  });
  await db.transact(
    db.tx.messages[opts.messageId].update({
      meta: stringifyMeta({ type: 'tool-result', tool: opts.tool, documentId } satisfies MessageMeta),
    }),
  );
  return documentId;
}
