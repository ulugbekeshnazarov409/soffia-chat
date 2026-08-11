import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PLANS } from '@/constants/plans';
import { useProfile } from '@/hooks/useProfile';
import { Check } from 'lucide-react-native';

export default function SubscriptionScreen() {
  const { colors } = useTheme();
  const { profile } = useProfile();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>{t('profile.subscription')}</Text>
      {PLANS.map((plan) => {
        const isCurrent = profile?.plan === plan.id;
        return (
          <Card
            key={plan.id}
            style={plan.highlight ? { borderColor: colors.accent, borderWidth: 2 } : undefined}
          >
            <View style={styles.planHeader}>
              <Text style={[styles.planName, { color: colors.text }]}>{t(plan.nameKey)}</Text>
              <Text style={[styles.planPrice, { color: colors.textSecondary }]}>
                {t(plan.priceKey)}
              </Text>
            </View>
            {plan.featureKeys.map((key) => (
              <View key={key} style={styles.featureRow}>
                <Check size={14} color={colors.accent} />
                <Text style={[styles.featureText, { color: colors.textSecondary }]}>
                  {t(key)}
                </Text>
              </View>
            ))}
            {isCurrent ? (
              <View style={[styles.currentBadge, { backgroundColor: colors.accentSoft }]}>
                <Text style={[styles.currentText, { color: colors.accent }]}>
                  {t('plans.currentPlan')}
                </Text>
              </View>
            ) : (
              <Button
                variant={plan.highlight ? 'primary' : 'secondary'}
                onPress={() => {}}
                style={styles.upgradeBtn}
              >
                {t('plans.upgrade')}
              </Button>
            )}
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  title: { fontSize: typography.headline, fontWeight: '700', marginBottom: spacing.xxl },
  planHeader: { marginBottom: spacing.md },
  planName: { fontSize: typography.title, fontWeight: '700' },
  planPrice: { fontSize: typography.footnote, marginTop: 4 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 3 },
  featureText: { fontSize: typography.footnote },
  currentBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    marginTop: spacing.md,
  },
  currentText: { fontSize: typography.caption, fontWeight: '600' },
  upgradeBtn: { marginTop: spacing.md },
});
