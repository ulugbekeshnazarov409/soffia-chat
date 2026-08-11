import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, type Theme } from '@/constants/theme';
import { usePreferences } from '@/store/preferences';

export function useTheme(): Theme {
  const systemScheme = useColorScheme();
  const themeMode = usePreferences((s) => s.themeMode);
  const resolved = themeMode === 'system' ? (systemScheme ?? 'dark') : themeMode;
  return resolved === 'light' ? lightTheme : darkTheme;
}
