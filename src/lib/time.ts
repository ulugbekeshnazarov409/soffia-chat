export function relativeTime(timestamp: number, now = Date.now()): { group: 'today' | 'yesterday' | 'week' | 'older'; ts: number } {
  const day = 24 * 60 * 60 * 1000;
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  if (timestamp >= startOfToday) return { group: 'today', ts: timestamp };
  if (timestamp >= startOfToday - day) return { group: 'yesterday', ts: timestamp };
  if (timestamp >= startOfToday - 7 * day) return { group: 'week', ts: timestamp };
  return { group: 'older', ts: timestamp };
}

export function formatDate(timestamp: number, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(timestamp);
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export function formatTime(timestamp: number, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(timestamp);
  } catch {
    return new Date(timestamp).toLocaleTimeString();
  }
}

export function todayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function monthPrefix(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
