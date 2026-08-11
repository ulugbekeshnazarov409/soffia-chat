import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { t } from '@/i18n';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { db } from '@/lib/instant';
import { toast } from '@/store/ui';
import Animated, { FadeIn } from 'react-native-reanimated';

export default function LoginScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email.includes('@')) {
      toast(t('errors.invalidEmail'), 'error');
      return;
    }
    setLoading(true);
    try {
      await db.auth.sendMagicCode({ email });
      setStep('code');
      toast(t('auth.resetSent'), 'success');
    } catch {
      toast(t('errors.generic'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!code.trim()) return;
    setLoading(true);
    try {
      await db.auth.signInWithMagicCode({ email, code: code.trim() });
    } catch {
      toast(t('errors.auth'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeIn.duration(400)}>
          <Text style={[styles.title, { color: colors.text }]}>{t('auth.signIn')}</Text>
          
          <View style={styles.form}>
            <Input
              label={t('auth.email')}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              editable={step === 'email'}
            />
            
            {step === 'code' && (
              <Animated.View entering={FadeIn.duration(300)}>
                <Input
                  label={t('auth.enterCode')}
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  placeholder="123456"
                />
              </Animated.View>
            )}
            
            {step === 'email' ? (
              <Button onPress={handleSendCode} loading={loading}>
                {t('auth.signIn')}
              </Button>
            ) : (
              <Button onPress={handleVerify} loading={loading}>
                {t('auth.verify')}
              </Button>
            )}
          </View>
          
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>
              {t('auth.noAccount')}
            </Text>
            <Button variant="ghost" onPress={() => router.replace('/(auth)/register')}>
              {t('auth.signUp')}
            </Button>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1, padding: spacing.xl, justifyContent: 'center' },
  title: { fontSize: typography.headline, fontWeight: '700', marginBottom: spacing.xxl },
  form: { gap: spacing.lg },
  footer: { alignItems: 'center', marginTop: spacing.xxl },
  footerText: { fontSize: typography.footnote },
});
