import { useMemo } from 'react';
import { db } from '@/lib/instant';
import type { Document } from '@/lib/instant';

export function useDocuments() {
  const { user } = db.useAuth();
  const userId = user?.id ?? null;

  const { isLoading, error, data } = db.useQuery(
    userId ? { profiles: { $: { where: { id: userId } }, documents: {} } } : null,
  );

  const documents = useMemo(() => {
    const list: Document[] = data?.profiles?.[0]?.documents ?? [];
    return [...list].sort((a, b) => (b.updatedAt ?? b.createdAt ?? 0) - (a.updatedAt ?? a.createdAt ?? 0));
  }, [data]);

  return { documents, isLoading, error };
}

export function useDocument(documentId: string | undefined) {
  const { isLoading, error, data } = db.useQuery(
    documentId ? { documents: { $: { where: { id: documentId } } } } : null,
  );
  const document = data?.documents?.[0] ?? null;
  return { document, isLoading, error };
}
