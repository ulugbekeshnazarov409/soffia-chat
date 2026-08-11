import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { t } from '@/i18n';
import { ChatInput } from '@/components/chat/ChatInput';
import { QuickActions } from '@/components/chat/ToolChip';
import { OfflineBanner } from '@/components/ui/Feedback';
import { useProfile } from '@/hooks/useProfile';
import { useTodayUsage } from '@/hooks/useTodayUsage';
import { startConversationWithMessage } from '@/services/chat';
import type { ToolKind } from '@/types';
import { toast } from '@/store/ui';
import Animated, { FadeInUp } from 'react-native-reanimated';

export default function ChatHomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { profile } = useProfile();
  const usage = useTodayUsage();

  const handleSend = async (text: string) => {
    if (!profile) return;
    try {
      const id = await startConversationWithMessage({
        profileId: profile.id,
        content: text,
        model: 'standard',
        usage,
      });
      router.push(`/(app)/(chat)/chat/${id}`);
    } catch {
      toast(t('errors.generic'), 'error');
    }
  };

  const handleTool = (kind: ToolKind) => {
    router.push(`/(app)/(tools)/create/${kind}`);
  };

  const handleAttach = () => {};

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <OfflineBanner />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          entering={FadeInUp.duration(600).delay(100)}
          style={styles.center}
        >
          <View style={[styles.logoWrap, { backgroundColor: colors.accentSoft }]}>
            <Text style={[styles.logoText, { color: colors.accent }]}>S</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            {t('chat.emptyTitle')}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t('chat.emptySubtitle')}
          </Text>
        </Animated.View>
        <QuickActions onToolPress={handleTool} />
      </ScrollView>
      <ChatInput onSend={handleSend} onAttach={handleAttach} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
    gap: spacing.md,
  },
  logoWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  logoText: { fontSize: 32, fontWeight: '800' },
  title: {
    fontSize: typography.headline,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.body,
    textAlign: 'center',
    lineHeight: typography.body * 1.5,
  },
});
