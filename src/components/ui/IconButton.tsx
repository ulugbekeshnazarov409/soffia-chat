import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { typography, MIN_TOUCH_TARGET } from '@/constants/theme';

interface IconButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  size?: number;
  label?: string;
  variant?: 'default' | 'accent';
}

export function IconButton({ icon, onPress, size = MIN_TOUCH_TARGET, label, variant = 'default' }: IconButtonProps) {
  const { colors } = useTheme();
  const bg = variant === 'accent' ? colors.accentSoft : 'transparent';

  return (
    <Pressable
      onPress={onPress}
      style={[styles.btn, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}
    >
      {icon}
      {label && <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: typography.caption, marginTop: 2 },
});
