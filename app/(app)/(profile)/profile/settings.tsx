import { Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { t } from '@/i18n';
import { useProfileActions, useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useState } from 'react';
import { hapticLight } from '@/services/haptics';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { profile } = useProfile();
  const { updateProfile } = useProfileActions();
  const [name, setName] = useState(profile?.name ?? '');

  const handleSave = async () => {
    hapticLight();
    await updateProfile({ name: name.trim() });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>{t('profile.account')}</Text>

      <Input
        label={t('auth.name')}
        value={name}
        onChangeText={setName}
      />
      <Input
        label={t('auth.email')}
        value={profile?.email ?? ''}
        editable={false}
      />

      <Button onPress={handleSave} style={styles.saveBtn}>
        {t('common.save')}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.lg },
  title: { fontSize: typography.headline, fontWeight: '700', marginBottom: spacing.md },
  saveBtn: { marginTop: spacing.md },
});
