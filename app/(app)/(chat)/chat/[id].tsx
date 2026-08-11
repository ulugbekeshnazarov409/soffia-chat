import { ChatHeader } from '@/components/chat/ChatHeader';
import { ChatInput } from '@/components/chat/ChatInput';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { useTheme } from '@/components/ThemeProvider';
import { OfflineBanner } from '@/components/ui/Feedback';
import { Skeleton } from '@/components/ui/Skeleton';
import { spacing } from '@/constants/theme';
import { useConversation } from '@/hooks/useConversation';
import { useProfile } from '@/hooks/useProfile';
import { useTodayUsage } from '@/hooks/useTodayUsage';
import { t } from '@/i18n';
import type { Message } from '@/lib/instant';
import { sendMessage } from '@/services/chat';
import { toast, useUIStore } from '@/store/ui';
import type { ModelKey } from '@/types';
import { FlashList } from '@shopify/flash-list';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

export default function ChatDetailScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { conversation, messages, isLoading } = useConversation(id);
  const { profile } = useProfile();
  const usage = useTodayUsage();
  const stream = useUIStore((s) => s.stream);
  const [model] = useState<ModelKey>((conversation?.model as ModelKey) ?? 'standard');
  const listRef = useRef<any>(null);

  const isStreaming = stream?.conversationId === id;

  const handleSend = useCallback(
    async (text: string) => {
      if (!profile || !id) return;
      try {
        await sendMessage({
          profileId: profile.id,
          conversationId: id,
          content: text,
          model,
          history: messages.map((m) => ({
            role: (m.role as 'user' | 'assistant') ?? 'user',
            content: m.content ?? '',
          })),
          usage,
        });
      } catch {
        toast(t('errors.generic'), 'error');
      }
    },
    [profile, id, messages, model, usage],
  );

  useEffect(() => {
    if (messages.length > 0 && listRef.current) {
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const renderItem = useCallback(
    ({ item }: { item: Message }) => (
      <Animated.View entering={FadeIn.duration(300)}>
        <MessageBubble message={item} />
      </Animated.View>
    ),
    [],
  );

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <ChatHeader model={model} onModelPress={() => {}} />
        <View style={styles.skeletonWrap}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={60} style={{ marginBottom: 12 }} />
          ))}
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ChatHeader model={model} onModelPress={() => {}} />
      <OfflineBanner />
      <FlashList
        ref={listRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => {
          if (messages.length > 0) {
            listRef.current?.scrollToEnd({ animated: false });
          }
        }}
      />
      {isStreaming && (
        <Animated.View entering={FadeIn.duration(200)}>
          <TypingIndicator />
        </Animated.View>
      )}
      <ChatInput
        onSend={handleSend}
        onAttach={() => {}}
        disabled={false}
        isStreaming={isStreaming}
        onStop={() => useUIStore.getState().clearStream(id!)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { flexGrow: 1, paddingVertical: spacing.md },
  skeletonWrap: { flex: 1, padding: spacing.xl },
});
