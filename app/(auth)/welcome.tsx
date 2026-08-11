import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { t } from '@/i18n';
import { Button } from '@/components/ui/Button';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.content}>
        <View
          style={[styles.logoWrap, { backgroundColor: colors.accentSoft }]}
        >
          <Text style={[styles.logoText, { color: colors.accent }]}>S</Text>
        </View>

        <Text
          style={[styles.title, { color: colors.text }]}
        >
          {t('auth.welcome')}
        </Text>

        <Text
          style={[styles.subtitle, { color: colors.textSecondary }]}
        >
          {t('auth.welcomeSubtitle')}
        </Text>
      </View>

      <View style={styles.actions}>
        <Button 
          variant="primary" 
          size="lg" 
          onPress={() => router.push('/(auth)/register')} 
          style={styles.btn}
        >
          {t('auth.getStarted')}
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onPress={() => router.push('/(auth)/login')}
        >
          {t('auth.signIn')}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'space-between', padding: spacing.xl },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
  logoWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  logoText: { fontSize: 40, fontWeight: '800' },
  title: { fontSize: typography.headline, fontWeight: '700', textAlign: 'center' },
  subtitle: { fontSize: typography.body, textAlign: 'center', lineHeight: typography.body * 1.5, paddingHorizontal: spacing.xl },
  actions: { gap: spacing.md, paddingBottom: spacing.xxl },
  btn: {},
});
