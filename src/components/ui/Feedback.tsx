import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { useUIStore } from '@/store/ui';
import { useOffline } from '@/hooks/useOffline';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

export function OfflineBanner() {
  const { colors } = useTheme();
  const offline = useOffline();
  if (!offline) return null;
  return (
    <Animated.View 
      entering={FadeIn.duration(200)} 
      exiting={FadeOut.duration(200)}
      style={[styles.banner, { backgroundColor: colors.dangerSoft }]}
    >
      <Text style={[styles.text, { color: colors.danger }]}>{t('chat.offline')}</Text>
    </Animated.View>
  );
}

export function ToastContainer() {
  const { colors } = useTheme();
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;
  return (
    <View style={styles.toastContainer}>
      {toasts.map((toast) => {
        const bg =
          toast.kind === 'error' ? colors.danger
          : toast.kind === 'success' ? colors.accent
          : colors.cardElevated;
        return (
          <Animated.View key={toast.id} entering={FadeIn} exiting={FadeOut}>
            <Pressable
              onPress={() => dismiss(toast.id)}
              style={[styles.toast, { backgroundColor: bg }]}
            >
              <Text style={[styles.toastText, { color: toast.kind === 'info' ? colors.text : '#FFF' }]}>
                {toast.message}
              </Text>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  text: { fontSize: typography.caption, fontWeight: '600' },
  toastContainer: {
    position: 'absolute',
    top: 60,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 999,
    gap: spacing.sm,
  },
  toast: {
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  toastText: { fontSize: typography.footnote, fontWeight: '500' },
});
