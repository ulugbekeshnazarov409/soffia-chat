import { Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { TOOLS, TOOL_MAP } from '@/constants/tools';
import type { ToolKind } from '@/types';
import {
  BookOpen, Presentation, ListChecks, Microscope, AlignLeft, GraduationCap,
} from 'lucide-react-native';

const ICON_MAP: Record<string, any> = {
  BookOpen, Presentation, ListChecks, Microscope, AlignLeft, GraduationCap,
};

interface ToolChipProps {
  kind: ToolKind;
  onPress: (kind: ToolKind) => void;
  compact?: boolean;
}

export function ToolChip({ kind, onPress, compact }: ToolChipProps) {
  const { colors } = useTheme();
  const tool = TOOL_MAP[kind];
  if (!tool) return null;
  const Icon = ICON_MAP[tool.icon] ?? BookOpen;

  return (
    <Pressable
      onPress={() => onPress(kind)}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: pressed ? colors.accentSoft : colors.card,
          borderColor: colors.border,
        },
        compact && styles.chipCompact,
      ]}
    >
      <Icon size={compact ? 16 : 20} color={colors.accent} />
      <Text
        style={[
          styles.chipText,
          { color: colors.text },
          compact && styles.chipTextCompact,
        ]}
        numberOfLines={1}
      >
        {t(tool.titleKey)}
      </Text>
    </Pressable>
  );
}

export function QuickActions({ onToolPress }: { onToolPress: (kind: ToolKind) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.quickRow}
    >
      {TOOLS.map((tool) => (
        <ToolChip key={tool.kind} kind={tool.kind} onPress={onToolPress} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  chipCompact: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipText: {
    fontSize: typography.footnote,
    fontWeight: '600',
  },
  chipTextCompact: {
    fontSize: typography.caption,
  },
  quickRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
