import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { radius, spacing, typography } from '@/constants/theme';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'accent' | 'danger';
}

export function Badge({ label, variant = 'default' }: BadgeProps) {
  const { colors } = useTheme();
  const bg =
    variant === 'accent' ? colors.accentSoft
    : variant === 'danger' ? colors.dangerSoft
    : colors.card;
  const textColor =
    variant === 'accent' ? colors.accent
    : variant === 'danger' ? colors.danger
    : colors.textSecondary;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    alignSelf: 'flex-start',
  },
  text: { fontSize: typography.caption, fontWeight: '600' },
});
