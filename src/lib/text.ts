export function truncate(text: string, max = 48): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function titleFromMessage(content: string): string {
  const firstLine = content.split('\n').find((l) => l.trim().length > 0) ?? '';
  return truncate(firstLine, 48) || 'New conversation';
}

export function parseMeta<T>(raw: string | null | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function stringifyMeta(meta: unknown): string {
  try {
    return JSON.stringify(meta);
  } catch {
    return '';
  }
}

const CARD_FENCE = /```soffia:card\s*\n([\s\S]*?)```/;

export function extractCard(content: string): { card: unknown; text: string } | null {
  const match = content.match(CARD_FENCE);
  if (!match) return null;
  try {
    const card = JSON.parse(match[1]);
    const text = content.replace(CARD_FENCE, '').trim();
    return { card, text };
  } catch {
    return null;
  }
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
