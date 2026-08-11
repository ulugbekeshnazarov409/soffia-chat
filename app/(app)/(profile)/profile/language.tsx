import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { usePreferences } from '@/store/preferences';
import { useProfileActions } from '@/hooks/useProfile';
import { Check } from 'lucide-react-native';
import type { AppLanguage } from '@/i18n';

const LANGUAGES: { key: AppLanguage; label: string }[] = [
  { key: 'uz', label: 'O\'zbekcha' },
  { key: 'ru', label: 'Русский' },
  { key: 'en', label: 'English' },
];

export default function LanguageScreen() {
  const { colors } = useTheme();
  const language = usePreferences((s) => s.language);
  const setLanguage = usePreferences((s) => s.setLanguage);
  const { updateProfile } = useProfileActions();

  const handleChange = async (lang: AppLanguage) => {
    setLanguage(lang);
    await updateProfile({ language: lang });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('profile.language')}</Text>
      {LANGUAGES.map((lang) => {
        const isActive = language === lang.key;
        return (
          <Pressable
            key={lang.key}
            onPress={() => handleChange(lang.key)}
            style={[
              styles.row,
              {
                backgroundColor: isActive ? colors.accentSoft : colors.card,
                borderColor: isActive ? colors.accent : colors.border,
              },
            ]}
          >
            <Text style={[styles.label, { color: isActive ? colors.accent : colors.text }]}>
              {lang.label}
            </Text>
            {isActive && <Check size={18} color={colors.accent} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl },
  title: { fontSize: typography.headline, fontWeight: '700', marginBottom: spacing.xxl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  label: { fontSize: typography.body, fontWeight: '500' },
});
