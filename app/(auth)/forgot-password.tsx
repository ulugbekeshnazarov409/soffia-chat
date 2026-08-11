import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { t } from '@/i18n';
import { Button } from '@/components/ui/Button';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('auth.resetPassword')}</Text>
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        {t('auth.resetSent')}
      </Text>
      <Button variant="ghost" onPress={() => router.back()}>
        {t('common.close')}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl, justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
  title: { fontSize: typography.headline, fontWeight: '700' },
  text: { fontSize: typography.body, textAlign: 'center' },
});
