import { View, Text, TextInput, Pressable, StyleSheet, Platform } from 'react-native';
import { useState, useRef } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { Send, Paperclip, Square } from 'lucide-react-native';
import { useUIStore } from '@/store/ui';
import { hapticMedium } from '@/services/haptics';
import { formatBytes } from '@/lib/time';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
} from 'react-native-reanimated';

interface ChatInputProps {
  onSend: (text: string) => void;
  onAttach: () => void;
  disabled?: boolean;
  isStreaming?: boolean;
  onStop?: () => void;
}

export function ChatInput({ onSend, onAttach, disabled, isStreaming, onStop }: ChatInputProps) {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const [inputHeight, setInputHeight] = useState(40);
  const inputRef = useRef<TextInput>(null);
  const staged = useUIStore((s) => s.stagedAttachments);
  const unstage = useUIStore((s) => s.unstageAttachment);
  const sendScale = useSharedValue(1);

  const canSend = text.trim().length > 0 && !disabled;
  const showStop = isStreaming && onStop;

  const handleSend = () => {
    if (!canSend && !showStop) return;
    
    if (showStop) {
      onStop();
      return;
    }
    
    hapticMedium();
    sendScale.value = withSpring(0.9, { damping: 10 });
    setTimeout(() => {
      sendScale.value = withSpring(1, { damping: 10 });
    }, 100);
    
    onSend(text.trim());
    setText('');
  };

  const sendButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.value }],
  }));

  const handleContentSizeChange = (event: any) => {
    const newHeight = Math.min(Math.max(40, event.nativeEvent.contentSize.height), 160);
    setInputHeight(newHeight);
  };

  return (
    <Animated.View style={[styles.container, { backgroundColor: colors.bg, borderTopColor: colors.border }]}>
      {staged.length > 0 && (
        <View style={styles.attachments}>
          {staged.map((file) => (
            <View
              key={file.uri}
              style={[styles.fileChip, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={styles.fileIcon}>📄</Text>
              <View style={styles.fileInfo}>
                <Text style={[styles.fileName, { color: colors.text }]} numberOfLines={1}>
                  {file.name}
                </Text>
                <Text style={[styles.fileSize, { color: colors.textTertiary }]}>
                  {formatBytes(file.size)}
                </Text>
              </View>
              <Pressable onPress={() => unstage(file.uri)} hitSlop={8}>
                <Text style={{ color: colors.textTertiary, fontSize: 16 }}>×</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
      
      <View style={[
        styles.inputRow, 
        { 
          backgroundColor: colors.card, 
          borderColor: colors.border,
          minHeight: Math.max(56, inputHeight + 16),
        }
      ]}>
        <Pressable
          onPress={onAttach}
          style={styles.iconBtn}
          hitSlop={8}
        >
          <Paperclip size={20} color={colors.textSecondary} />
        </Pressable>
        
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={setText}
          placeholder={t('chat.placeholder')}
          placeholderTextColor={colors.textTertiary}
          multiline
          onContentSizeChange={handleContentSizeChange}
          style={[
            styles.input, 
            { 
              color: colors.text,
              maxHeight: 160,
            }
          ]}
          editable={!disabled}
        />
        
        <Pressable
          onPress={handleSend}
          disabled={!canSend && !showStop}
          style={styles.iconBtn}
        >
          <Animated.View style={sendButtonStyle}>
            {showStop ? (
              <View style={[styles.sendBtn, { backgroundColor: colors.danger }]}>
                <Square size={14} color="#FFF" fill="#FFF" />
              </View>
            ) : (
              <View style={[styles.sendBtn, { backgroundColor: canSend ? colors.accent : colors.border }]}>
                <Send size={16} color={canSend ? colors.accentContrast : colors.textTertiary} />
              </View>
            )}
          </Animated.View>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
  },
  attachments: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    maxWidth: 200,
  },
  fileIcon: { fontSize: 16 },
  fileInfo: { flex: 1 },
  fileName: { fontSize: typography.caption, fontWeight: '500' },
  fileSize: { fontSize: 11 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: typography.body,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    minHeight: 40,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
