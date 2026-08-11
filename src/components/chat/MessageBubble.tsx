import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import type { Message as MessageType } from '@/lib/instant';
import { parseMeta } from '@/lib/text';
import type { MessageMeta } from '@/types';
import { t } from '@/i18n';
import { formatTime } from '@/lib/time';
import { usePreferences } from '@/store/preferences';

interface MessageBubbleProps {
  message: MessageType;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const { colors } = useTheme();
  const language = usePreferences((s) => s.language);
  const isUser = message.role === 'user';
  const isError = message.status === 'error';
  const meta = parseMeta<MessageMeta>(message.meta);

  const locale = language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-US';

  return (
    <View style={[styles.row, isUser && styles.rowUser]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: isUser ? colors.userBubble : colors.card,
            borderColor: isError ? colors.danger : colors.border,
            borderWidth: isError ? 1 : 0,
            maxWidth: '82%',
          },
          isUser && styles.bubbleUser,
        ]}
      >
        {isError && meta?.type === 'error' ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {t(meta.code === 'ai-not-configured' ? 'errors.aiNotConfigured' : 'errors.ai')}
          </Text>
        ) : (
          <Text style={[styles.content, { color: colors.text }]} selectable>
            {message.content}
          </Text>
        )}
        <Text style={[styles.time, { color: colors.textTertiary }]}>
          {formatTime(message.createdAt ?? Date.now(), locale)}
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
  rowUser: {
    justifyContent: 'flex-end',
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  bubbleUser: {
    borderBottomRightRadius: 6,
  },
  content: {
    fontSize: typography.body,
    lineHeight: typography.body * 1.55,
  },
  time: {
    fontSize: 11,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  errorText: {
    fontSize: typography.footnote,
    fontWeight: '500',
  },
});
