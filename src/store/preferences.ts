import { create } from 'zustand';
import type { ThemeMode } from '@/constants/theme';
import { applyLanguage, DEFAULT_LANGUAGE, type AppLanguage } from '@/i18n';

interface PreferencesState {
  themeMode: ThemeMode;
  language: AppLanguage;
  hydrated: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (language: AppLanguage) => void;
  hydrate: (prefs: { themeMode?: string | null; language?: string | null }) => void;
}

export const usePreferences = create<PreferencesState>((set) => ({
  themeMode: 'dark',
  language: DEFAULT_LANGUAGE,
  hydrated: false,
  setThemeMode: (mode) => set({ themeMode: mode }),
  setLanguage: (language) => {
    applyLanguage(language);
    set({ language });
  },
  hydrate: (prefs) => {
    const themeMode: ThemeMode =
      prefs.themeMode === 'light' || prefs.themeMode === 'system' || prefs.themeMode === 'dark'
        ? prefs.themeMode
        : 'dark';
    const language: AppLanguage =
      prefs.language === 'uz' || prefs.language === 'ru' || prefs.language === 'en'
        ? prefs.language
        : DEFAULT_LANGUAGE;
    applyLanguage(language);
    set({ themeMode, language, hydrated: true });
  },
}));
