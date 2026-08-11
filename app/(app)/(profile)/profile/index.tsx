import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { useProfile, useProfileActions } from '@/hooks/useProfile';
import { useMonthlyUsage } from '@/hooks/useTodayUsage';
import { ChevronRight, LogOut, CreditCard, Globe, Palette, Settings, MessageSquare, FileText } from 'lucide-react-native';
import { hapticLight } from '@/services/haptics';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { profile, isLoading } = useProfile();
  const { signOut } = useProfileActions();
  const monthly = useMonthlyUsage();

  if (isLoading || !profile) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={styles.header}>
          <Skeleton height={80} width={80} borderRadius={40} />
          <Skeleton height={20} width={150} style={{ marginTop: 12 }} />
          <Skeleton height={14} width={200} style={{ marginTop: 8 }} />
        </View>
      </View>
    );
  }

  const handleLogout = async () => {
    hapticLight();
    await signOut();
  };

  const planLabel = profile.plan === 'pro' ? 'Pro' : profile.plan === 'premium' ? 'Premium' : 'Free';

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <Avatar uri={profile.avatar} name={profile.name} size={80} />
        <Text style={[styles.name, { color: colors.text }]}>{profile.name}</Text>
        <Text style={[styles.email, { color: colors.textSecondary }]}>{profile.email}</Text>
        <Badge label={planLabel} variant="accent" />
      </View>

      <View style={[styles.usageRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.usageItem}>
          <MessageSquare size={18} color={colors.accent} />
          <Text style={[styles.usageValue, { color: colors.text }]}>{monthly.messages}</Text>
          <Text style={[styles.usageLabel, { color: colors.textSecondary }]}>
            {t('usage.messagesToday')}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.usageItem}>
          <FileText size={18} color={colors.accent} />
          <Text style={[styles.usageValue, { color: colors.text }]}>{monthly.generations}</Text>
          <Text style={[styles.usageLabel, { color: colors.textSecondary }]}>
            {t('usage.documentsThisMonth')}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <SettingsRow
          icon={<CreditCard size={18} color={colors.textSecondary} />}
          label={t('profile.subscription')}
          onPress={() => router.push('/(app)/(profile)/profile/subscription')}
        />
        <SettingsRow
          icon={<Palette size={18} color={colors.textSecondary} />}
          label={t('profile.appearance')}
          onPress={() => router.push('/(app)/(profile)/profile/appearance')}
        />
        <SettingsRow
          icon={<Globe size={18} color={colors.textSecondary} />}
          label={t('profile.language')}
          onPress={() => router.push('/(app)/(profile)/profile/language')}
        />
        <SettingsRow
          icon={<Settings size={18} color={colors.textSecondary} />}
          label={t('profile.account')}
          onPress={() => router.push('/(app)/(profile)/profile/settings')}
        />
      </View>

      <View style={styles.section}>
        <Pressable
          onPress={handleLogout}
          style={[styles.logoutBtn, { borderColor: colors.dangerSoft }]}
        >
          <LogOut size={18} color={colors.danger} />
          <Text style={[styles.logoutText, { color: colors.danger }]}>{t('profile.logout')}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function SettingsRow({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => { hapticLight(); onPress(); }}
      style={[styles.row, { borderBottomColor: colors.border }]}
    >
      {icon}
      <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
      <ChevronRight size={16} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.sm,
  },
  name: { fontSize: typography.title, fontWeight: '700' },
  email: { fontSize: typography.footnote },
  usageRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  usageItem: { flex: 1, alignItems: 'center', gap: 4 },
  usageValue: { fontSize: typography.title, fontWeight: '700' },
  usageLabel: { fontSize: typography.caption, textAlign: 'center' },
  divider: { width: 1, marginVertical: spacing.sm },
  section: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
  },
  rowLabel: { flex: 1, fontSize: typography.body },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  logoutText: { fontSize: typography.body, fontWeight: '600' },
});
