import { INSTANT_APP_ID } from '@/config/app';
import { i, id, init, lookup, tx } from '@instantdb/react-native';

const schema = i.schema({
  entities: {
    $files: i.entity({
      path: i.string().unique().indexed(),
      url: i.string(),
    }),
    $streams: i.entity({
      abortReason: i.string().optional(),
      clientId: i.string().unique().indexed(),
      done: i.boolean().optional(),
      size: i.number().optional(),
    }),
    $users: i.entity({
      email: i.string().unique().indexed().optional(),
      name: i.string().optional(),
      imageURL: i.string().optional(),
      type: i.string().optional(),
    }),
    profiles: i.entity({
      email: i.string().indexed(),
      name: i.string(),
      avatar: i.string(),
      language: i.string(),
      plan: i.string().indexed(),
      balance: i.number(),
      onboardingCompleted: i.boolean(),
      createdAt: i.number().indexed(),
      updatedAt: i.number(),
    }),
    conversations: i.entity({
      title: i.string(),
      category: i.string().indexed(),
      model: i.string(),
      archived: i.boolean().indexed(),
      favorited: i.boolean(),
      createdAt: i.number().indexed(),
      updatedAt: i.number().indexed(),
    }),
    messages: i.entity({
      role: i.string().indexed(),
      content: i.string(),
      meta: i.string(),
      status: i.string(),
      feedback: i.string(),
      createdAt: i.number().indexed(),
    }),
    attachments: i.entity({
      name: i.string(),
      size: i.number(),
      mimeType: i.string(),
      uri: i.string(),
      kind: i.string(),
      status: i.string(),
      createdAt: i.number(),
    }),
    documents: i.entity({
      title: i.string(),
      type: i.string().indexed(),
      content: i.string(),
      favorited: i.boolean().indexed(),
      createdAt: i.number().indexed(),
      updatedAt: i.number(),
    }),
    usage: i.entity({
      date: i.string().indexed(),
      generations: i.number(),
      messages: i.number(),
      updatedAt: i.number(),
    }),
    settings: i.entity({
      theme: i.string(),
      notifications: i.boolean(),
      updatedAt: i.number(),
    }),
  },
  links: {
    $streams$files: {
      forward: { on: '$streams', has: 'many', label: '$files' },
      reverse: { on: '$files', has: 'one', label: '$stream', onDelete: 'cascade' },
    },
    $usersLinkedPrimaryUser: {
      forward: { on: '$users', has: 'one', label: 'linkedPrimaryUser', onDelete: 'cascade' },
      reverse: { on: '$users', has: 'many', label: 'linkedGuestUsers' },
    },
    profileConversations: {
      forward: { on: 'profiles', has: 'many', label: 'conversations' },
      reverse: { on: 'conversations', has: 'one', label: 'profile' },
    },
    conversationMessages: {
      forward: { on: 'conversations', has: 'many', label: 'messages' },
      reverse: { on: 'messages', has: 'one', label: 'conversation' },
    },
    messageAttachments: {
      forward: { on: 'messages', has: 'many', label: 'attachments' },
      reverse: { on: 'attachments', has: 'one', label: 'message' },
    },
    profileDocuments: {
      forward: { on: 'profiles', has: 'many', label: 'documents' },
      reverse: { on: 'documents', has: 'one', label: 'profile' },
    },
    profileUsage: {
      forward: { on: 'profiles', has: 'many', label: 'usage' },
      reverse: { on: 'usage', has: 'one', label: 'profile' },
    },
    profileSettings: {
      forward: { on: 'profiles', has: 'one', label: 'settings' },
      reverse: { on: 'settings', has: 'one', label: 'profile' },
    },
  },
});

export type AppSchema = typeof schema;

export const db = init({ appId: INSTANT_APP_ID, schema });

export type AppDatabase = typeof db;

export { id, lookup, tx };

export type Profile = import('@instantdb/react-native').InstaQLEntity<AppSchema, 'profiles'>;
export type Conversation = import('@instantdb/react-native').InstaQLEntity<
  AppSchema,
  'conversations'
>;
export type Message = import('@instantdb/react-native').InstaQLEntity<AppSchema, 'messages'>;
export type Attachment = import('@instantdb/react-native').InstaQLEntity<AppSchema, 'attachments'>;
export type Document = import('@instantdb/react-native').InstaQLEntity<AppSchema, 'documents'>;
export type Usage = import('@instantdb/react-native').InstaQLEntity<AppSchema, 'usage'>;
export type Settings = import('@instantdb/react-native').InstaQLEntity<AppSchema, 'settings'>;

export type ConversationWithMessages = import('@instantdb/react-native').InstaQLEntity<
  AppSchema,
  'conversations',
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  { messages: { attachments: {} } }
>;
