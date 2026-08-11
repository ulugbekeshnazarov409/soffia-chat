import type { AttachmentKind, AttachmentStatus } from '@/types';

export interface PickedFile {
  uri: string;
  name: string;
  size: number;
  mimeType: string;
  kind: AttachmentKind;
}

export interface StoredAttachment extends PickedFile {
  status: AttachmentStatus;
}

/**
 * Storage abstraction for attachments.
 *
 * InstantDB does not provide file storage, so v1 stores file metadata and
 * keeps the binary on-device (the local URI). The interface is isolated so a
 * real remote storage provider (S3, Instant storage, etc.) can be swapped in
 * without touching UI code. Nothing here pretends a remote upload happened.
 */
export const attachmentStorage = {
  async store(file: PickedFile): Promise<StoredAttachment> {
    return { ...file, status: 'local' };
  },

  async remove(_attachment: StoredAttachment): Promise<void> {
    // Local files are owned by the OS picker caches; nothing to delete safely.
  },
};

export function mimeTypeToKind(mimeType: string, name: string): AttachmentKind {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('audio/')) return 'audio';
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (['m4a', 'mp3', 'wav', 'aac', 'ogg'].includes(ext)) return 'audio';
  return 'document';
}

export function fileIconName(kind: AttachmentKind): string {
  switch (kind) {
    case 'image':
      return 'Image';
    case 'audio':
      return 'Mic';
    default:
      return 'FileText';
  }
}
