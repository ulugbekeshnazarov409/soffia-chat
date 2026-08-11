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

export default function RegisterScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'form' | 'code'>('form');
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    if (!name.trim()) { toast(t('errors.requiredField'), 'error'); return; }
    if (!email.includes('@')) { toast(t('errors.invalidEmail'), 'error'); return; }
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
      await db.auth.signInWithMagicCode({
        email,
        code: code.trim(),
        extraFields: { name: name.trim() },
      });
    } catch {
      toast(t('errors.generic'), 'error');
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
          <Text style={[styles.title, { color: colors.text }]}>{t('auth.signUp')}</Text>
          
          <View style={styles.form}>
            {step === 'form' ? (
              <>
                <Input label={t('auth.name')} value={name} onChangeText={setName} />
                <Input
                  label={t('auth.email')}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                <Button onPress={handleSendCode} loading={loading}>
                  {t('auth.signUp')}
                </Button>
              </>
            ) : (
              <>
                <Text style={[styles.codeLabel, { color: colors.textSecondary }]}>
                  {t('auth.resetSent')}
                </Text>
                <Input
                  label={t('auth.enterCode')}
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  placeholder="123456"
                />
                <Button onPress={handleVerify} loading={loading}>
                  {t('auth.verify')}
                </Button>
              </>
            )}
          </View>
          
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>
              {t('auth.hasAccount')}
            </Text>
            <Button variant="ghost" onPress={() => router.replace('/(auth)/login')}>
              {t('auth.signIn')}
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
  codeLabel: { fontSize: typography.body, textAlign: 'center' },
  form: { gap: spacing.lg },
  footer: { alignItems: 'center', marginTop: spacing.xxl },
  footerText: { fontSize: typography.footnote },
});
