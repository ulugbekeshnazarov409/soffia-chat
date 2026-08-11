import { create } from 'zustand';
import type { PickedFile } from '@/services/storage';

export interface StreamState {
  conversationId: string;
  text: string;
  status: 'streaming' | 'error';
  errorKey?: string;
}

export interface Toast {
  id: string;
  message: string;
  kind: 'info' | 'success' | 'error';
}

interface UIState {
  sidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  stream: StreamState | null;
  startStream: (conversationId: string) => void;
  updateStreamText: (conversationId: string, text: string) => void;
  failStream: (conversationId: string, errorKey: string) => void;
  clearStream: (conversationId: string) => void;

  stagedAttachments: PickedFile[];
  stageAttachment: (file: PickedFile) => void;
  unstageAttachment: (uri: string) => void;
  clearStagedAttachments: () => void;

  toasts: Toast[];
  pushToast: (message: string, kind?: Toast['kind']) => void;
  dismissToast: (id: string) => void;
}

let toastCounter = 0;

export const useUIStore = create<UIState>((set, get) => ({
  sidebarOpen: false,
  openSidebar: () => set({ sidebarOpen: true }),
  closeSidebar: () => set({ sidebarOpen: false }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  stream: null,
  startStream: (conversationId) =>
    set({ stream: { conversationId, text: '', status: 'streaming' } }),
  updateStreamText: (conversationId, text) => {
    const current = get().stream;
    if (!current || current.conversationId !== conversationId) return;
    set({ stream: { ...current, text } });
  },
  failStream: (conversationId, errorKey) => {
    const current = get().stream;
    if (!current || current.conversationId !== conversationId) return;
    set({ stream: { ...current, status: 'error', errorKey } });
  },
  clearStream: (conversationId) => {
    const current = get().stream;
    if (!current || current.conversationId !== conversationId) return;
    set({ stream: null });
  },

  stagedAttachments: [],
  stageAttachment: (file) =>
    set((state) => ({ stagedAttachments: [...state.stagedAttachments, file] })),
  unstageAttachment: (uri) =>
    set((state) => ({
      stagedAttachments: state.stagedAttachments.filter((f) => f.uri !== uri),
    })),
  clearStagedAttachments: () => set({ stagedAttachments: [] }),

  toasts: [],
  pushToast: (message, kind = 'info') => {
    const id = `toast-${++toastCounter}`;
    set((state) => ({ toasts: [...state.toasts.slice(-2), { id, message, kind }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3200);
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export function toast(message: string, kind: Toast['kind'] = 'info') {
  useUIStore.getState().pushToast(message, kind);
}
