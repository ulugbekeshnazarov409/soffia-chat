import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { Menu, ChevronDown } from 'lucide-react-native';
import { useUIStore } from '@/store/ui';
import type { ModelKey } from '@/types';
import { SOFFIA_MODELS } from '@/constants/models';

interface ChatHeaderProps {
  model: ModelKey;
  onModelPress: () => void;
}

export function ChatHeader({ model, onModelPress }: ChatHeaderProps) {
  const { colors } = useTheme();
  const openSidebar = useUIStore((s) => s.openSidebar);
  const modelDef = SOFFIA_MODELS.find((m) => m.key === model);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, borderBottomColor: colors.border }]}>
      <Pressable onPress={openSidebar} style={styles.menuBtn} hitSlop={8}>
        <Menu size={22} color={colors.text} />
      </Pressable>
      <View style={styles.center}>
        <Text style={[styles.title, { color: colors.text }]}>{t('app.name')}</Text>
      </View>
      <Pressable onPress={onModelPress} style={styles.modelBtn}>
        <Text style={[styles.modelText, { color: colors.textSecondary }]} numberOfLines={1}>
          {modelDef ? t(modelDef.nameKey) : model}
        </Text>
        <ChevronDown size={14} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    height: 56,
    borderBottomWidth: 1,
  },
  menuBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: typography.callout,
    fontWeight: '700',
  },
  modelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  modelText: {
    fontSize: typography.caption,
    fontWeight: '500',
    maxWidth: 100,
  },
});
