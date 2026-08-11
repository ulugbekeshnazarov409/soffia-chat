export type Plan = 'free' | 'pro' | 'premium';

export type ConversationCategory = 'chat' | ToolKind;

export type ToolKind =
  | 'course-work'
  | 'presentation'
  | 'quiz'
  | 'research-paper'
  | 'abstract'
  | 'thesis';

export type MessageRole = 'user' | 'assistant';

export type MessageStatus = 'ready' | 'streaming' | 'error';

export type AttachmentKind = 'document' | 'image' | 'audio';

export type AttachmentStatus = 'local' | 'processing' | 'ready' | 'failed';

export interface ToolFieldOption {
  value: string;
  labelKey: string;
}

export interface ToolField {
  key: string;
  labelKey: string;
  kind: 'text' | 'textarea' | 'select';
  placeholderKey?: string;
  options?: ToolFieldOption[];
  required?: boolean;
  multiline?: boolean;
}

export interface ToolDefinition {
  kind: ToolKind;
  titleKey: string;
  descriptionKey: string;
  icon: string;
  fields: ToolField[];
}

export type CardPayload = {
  kind: ToolKind;
  introKey?: string;
  values?: Record<string, string>;
};

export type MessageMeta =
  | { type: 'card'; card: CardPayload }
  | { type: 'tool-request'; tool: ToolKind; params: Record<string, string> }
  | { type: 'tool-result'; tool: ToolKind; documentId?: string }
  | { type: 'error'; code: 'ai-not-configured' | 'ai-failed'; detail?: string }
  | { type: 'voice' };

export interface AIConfig {
  baseUrl: string;
  apiKey: string;
  models: {
    standard: string;
    academic: string;
    pro: string;
  };
}

export type ModelKey = 'standard' | 'academic' | 'pro';

export interface AIChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}
