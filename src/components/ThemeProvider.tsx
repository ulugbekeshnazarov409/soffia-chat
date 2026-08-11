import { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, type Theme } from '@/constants/theme';
import { usePreferences } from '@/store/preferences';

const ThemeContext = createContext<Theme>(darkTheme);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const themeMode = usePreferences((s) => s.themeMode);
  const theme = useMemo(() => {
    const resolved = themeMode === 'system' ? (systemScheme ?? 'dark') : themeMode;
    return resolved === 'light' ? lightTheme : darkTheme;
  }, [themeMode, systemScheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
