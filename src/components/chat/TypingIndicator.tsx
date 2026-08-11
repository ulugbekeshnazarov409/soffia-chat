import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { t } from '@/i18n';

export function TypingIndicator() {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.bubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[styles.dot, { backgroundColor: colors.textTertiary }]}
            />
          ))}
        </View>
        <Text style={[styles.label, { color: colors.textTertiary }]}>
          {t('chat.thinking')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginVertical: 3,
  },
  bubble: {
    borderRadius: 18,
    borderBottomLeftRadius: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    maxWidth: '70%',
  },
  dots: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontSize: typography.caption,
  },
});
