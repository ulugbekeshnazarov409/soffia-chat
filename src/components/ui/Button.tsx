import { Pressable, Text, StyleSheet, ActivityIndicator, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { radius, spacing, typography, MIN_TOUCH_TARGET } from '@/constants/theme';
import type { ReactNode } from 'react';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', loading, children, style, disabled, onPress }: ButtonProps) {
  const { colors } = useTheme();

  const bg =
    variant === 'primary' ? colors.accent
    : variant === 'danger' ? colors.danger
    : variant === 'secondary' ? colors.card
    : 'transparent';

  const textColor =
    variant === 'primary' ? colors.accentContrast
    : variant === 'danger' ? '#FFFFFF'
    : variant === 'secondary' ? colors.text
    : colors.textSecondary;

  const padH = size === 'sm' ? spacing.md : size === 'lg' ? spacing.xxl : spacing.xl;
  const padV = size === 'sm' ? spacing.sm : size === 'lg' ? spacing.lg : spacing.md;
  const fontSize = size === 'sm' ? typography.footnote : size === 'lg' ? typography.title : typography.body;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        {
          backgroundColor: bg,
          paddingHorizontal: padH,
          paddingVertical: padV,
          borderRadius: radius.md,
          opacity: disabled ? 0.4 : 1,
          borderColor: variant === 'secondary' ? colors.border : 'transparent',
          borderWidth: variant === 'secondary' ? 1 : 0,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={[styles.text, { color: textColor, fontSize }]}>{children}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: MIN_TOUCH_TARGET,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
