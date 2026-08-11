import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { t } from '@/i18n';
import { usePreferences } from '@/store/preferences';
import { useProfileActions } from '@/hooks/useProfile';
import { Button } from '@/components/ui/Button';
import type { ThemeMode } from '@/constants/theme';

const MODES: { key: ThemeMode; labelKey: string }[] = [
  { key: 'dark', labelKey: 'settings.dark' },
  { key: 'light', labelKey: 'settings.light' },
  { key: 'system', labelKey: 'settings.system' },
];

export default function AppearanceScreen() {
  const { colors } = useTheme();
  const themeMode = usePreferences((s) => s.themeMode);
  const setThemeMode = usePreferences((s) => s.setThemeMode);
  const { updateSettings } = useProfileActions();

  const handleChange = async (mode: ThemeMode) => {
    setThemeMode(mode);
    await updateSettings({ theme: mode });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('profile.appearance')}</Text>
      <View style={styles.options}>
        {MODES.map((mode) => (
          <Button
            key={mode.key}
            variant={themeMode === mode.key ? 'primary' : 'secondary'}
            onPress={() => handleChange(mode.key)}
            style={styles.option}
          >
            {t(mode.labelKey)}
          </Button>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl },
  title: { fontSize: typography.headline, fontWeight: '700', marginBottom: spacing.xxl },
  options: { gap: spacing.md },
  option: {},
});
