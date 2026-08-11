// Docs: https://www.instantdb.com/docs/permissions

import type { InstantRules } from '@instantdb/react-native';

const rules = {
  $users: {
    allow: {
      view: 'auth.id != null',
      create: 'true',
      update: 'auth.id == data.id',
    },
    bind: {
      isOwner: 'auth.id == data.id',
    },
  },
  $files: {
    allow: {
      view: 'auth.id != null',
      create:
        "auth.id != null && (data.path.startsWith('avatars/') || data.path.startsWith('attachments/') || data.path.startsWith('documents/'))",
      update: 'false',
      delete: 'false',
    },
  },
  profiles: {
    allow: {
      view: 'isOwner',
      create: 'auth.id != null && auth.id == data.id',
      update: 'isOwner',
      delete: 'isOwner',
    },
    bind: {
      isOwner: 'auth.id != null && auth.id == data.id',
    },
  },
  conversations: {
    allow: {
      view: 'isOwner',
      create: 'isOwner',
      update: 'isOwner',
      delete: 'isOwner',
    },
    bind: {
      isOwner: "auth.id != null && auth.id in data.ref('profile.id')",
    },
  },
  messages: {
    allow: {
      view: 'isOwner',
      create: 'isOwner',
      update: 'isOwner',
      delete: 'isOwner',
    },
    bind: {
      isOwner: "auth.id != null && auth.id in data.ref('conversation.profile.id')",
    },
  },
  attachments: {
    allow: {
      view: 'isOwner',
      create: 'isOwner',
      update: 'isOwner',
      delete: 'isOwner',
    },
    bind: {
      isOwner: "auth.id != null && auth.id in data.ref('message.conversation.profile.id')",
    },
  },
  documents: {
    allow: {
      view: 'isOwner',
      create: 'isOwner',
      update: 'isOwner',
      delete: 'isOwner',
    },
    bind: {
      isOwner: "auth.id != null && auth.id in data.ref('profile.id')",
    },
  },
  usage: {
    allow: {
      view: 'isOwner',
      create: 'isOwner',
      update: 'isOwner',
      delete: 'isOwner',
    },
    bind: {
      isOwner: "auth.id != null && auth.id in data.ref('profile.id')",
    },
  },
  settings: {
    allow: {
      view: 'isOwner',
      create: 'isOwner',
      update: 'isOwner',
      delete: 'isOwner',
    },
    bind: {
      isOwner: "auth.id != null && auth.id in data.ref('profile.id')",
    },
  },
} satisfies InstantRules;

export default rules;
