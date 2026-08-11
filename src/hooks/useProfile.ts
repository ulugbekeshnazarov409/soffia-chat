import { useEffect, useMemo, useRef } from 'react';
import { db, id as newId } from '@/lib/instant';
import { applyLanguage } from '@/i18n';
import { usePreferences } from '@/store/preferences';
import type { Plan } from '@/types';

export function useAuthUser() {
  const auth = db.useAuth();
  return auth;
}

export function useProfile() {
  const { user, isLoading: authLoading } = db.useAuth();
  const userId = user?.id ?? null;

  const { isLoading, error, data } = db.useQuery(
    userId
      ? {
          profiles: {
            $: { where: { id: userId } },
            settings: {},
          },
        }
      : null,
  );

  const profile = data?.profiles?.[0] ?? null;
  const settings = profile?.settings ?? null;

  return {
    user,
    profile,
    settings,
    isLoading: authLoading || (userId ? isLoading : false),
    error,
  };
}

export function useEnsureProfile(opts: { pendingName?: string | null } = {}) {
  const { user } = db.useAuth();
  const userId = user?.id ?? null;
  const { isLoading, data } = db.useQuery(
    userId ? { profiles: { $: { where: { id: userId } } } } : null,
  );
  const creating = useRef(false);

  useEffect(() => {
    if (!userId || isLoading || creating.current) return;
    const existing = data?.profiles?.[0];
    if (existing) return;
    creating.current = true;
    const now = Date.now();
    const email = user?.email ?? '';
    const fallbackName = email.split('@')[0] ?? 'Student';
    void db
      .transact(
        db.tx.profiles[userId].update({
          email,
          name: opts.pendingName?.trim() || fallbackName,
          avatar: '',
          language: 'uz',
          plan: 'free' satisfies Plan,
          balance: 0,
          onboardingCompleted: true,
          createdAt: now,
          updatedAt: now,
        }),
      )
      .catch(() => {
        creating.current = false;
      });
  }, [userId, isLoading, data, user?.email, opts.pendingName]);
}

export function usePreferencesSync() {
  const { profile, settings } = useProfile();
  const hydrate = usePreferences((s) => s.hydrate);
  const hydrated = usePreferences((s) => s.hydrated);

  const language = profile?.language ?? null;
  const theme = settings?.theme ?? null;

  useEffect(() => {
    if (!profile) return;
    hydrate({ themeMode: theme, language });
    applyLanguage(language as any);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id, theme, language]);

  return { hydrated };
}

export function useProfileActions() {
  const { user } = db.useAuth();
  const userId = user?.id ?? null;

  return useMemo(
    () => ({
      async updateProfile(fields: { name?: string; avatar?: string; language?: string }) {
        if (!userId) return;
        await db.transact(
          db.tx.profiles[userId].update({ ...fields, updatedAt: Date.now() }),
        );
      },
      async updateSettings(fields: { theme?: string; notifications?: boolean }) {
        if (!userId) return;
        const { data } = await db.queryOnce({
          profiles: { $: { where: { id: userId } }, settings: {} },
        });
        const settingsRow = (data?.profiles?.[0] as any)?.settings ?? null;
        if (settingsRow) {
          await db.transact(
            db.tx.settings[settingsRow.id].update({ ...fields, updatedAt: Date.now() }),
          );
        } else {
          await db.transact(
            db.tx.settings[newId()]
              .update({
                theme: fields.theme ?? 'dark',
                notifications: fields.notifications ?? true,
                updatedAt: Date.now(),
              })
              .link({ profile: userId }),
          );
        }
      },
      async signOut() {
        await db.auth.signOut();
      },
    }),
    [userId],
  );
}
