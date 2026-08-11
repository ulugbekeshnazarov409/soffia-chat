import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { Button } from '@/components/ui/Button';
import { TOOL_MAP, buildToolPrompt } from '@/constants/tools';
import { useProfile } from '@/hooks/useProfile';
import { useTodayUsage } from '@/hooks/useTodayUsage';
import { startToolConversation } from '@/services/chat';
import { toast } from '@/store/ui';
import type { ToolKind, ToolField } from '@/types';

export default function CreateToolScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const tool = TOOL_MAP[kind as ToolKind];
  const { profile } = useProfile();
  const usage = useTodayUsage();
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const title = tool ? t(tool.titleKey) : kind ?? '';

  const handleGenerate = async () => {
    if (!profile || !tool) return;
    const required = tool.fields.filter((f) => f.required);
    for (const f of required) {
      if (!values[f.key]?.trim()) {
        toast(t('errors.requiredField'), 'error');
        return;
      }
    }
    setLoading(true);
    try {
      const prompt = buildToolPrompt(tool.kind, title, values);
      const conversationId = await startToolConversation({
        profileId: profile.id,
        tool: tool.kind,
        prompt,
        params: values,
        model: 'standard',
        usage,
      });
      router.replace(`/(app)/(chat)/chat/${conversationId}`);
    } catch {
      toast(t('errors.generic'), 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!tool) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.text }}>Tool not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.text }]}>{t(tool.titleKey)}</Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>
          {t(tool.descriptionKey)}
        </Text>

        <View style={styles.fields}>
          {tool.fields.map((field) => (
            <FieldInput
              key={field.key}
              field={field}
              value={values[field.key] ?? ''}
              onChange={(v) => setValues((prev) => ({ ...prev, [field.key]: v }))}
            />
          ))}
        </View>

        <Button
          onPress={handleGenerate}
          loading={loading}
          style={styles.generateBtn}
        >
          {t('tools.generate')}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: ToolField;
  value: string;
  onChange: (v: string) => void;
}) {
  const { colors } = useTheme();
  const label = t(field.labelKey);

  if (field.kind === 'select' && field.options) {
    return (
      <View style={styles.fieldWrap}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsRow}>
          {field.options.map((opt) => {
            const isActive = (value || field.options![0].value) === opt.value;
            return (
              <Button
                key={opt.value}
                variant={isActive ? 'primary' : 'secondary'}
                size="sm"
                onPress={() => onChange(opt.value)}
                style={styles.optionBtn}
              >
                {t(opt.labelKey)}
              </Button>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <View
        style={[
          styles.textInput,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            minHeight: field.multiline ? 100 : 48,
          },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={field.placeholderKey ? t(field.placeholderKey) : ''}
          placeholderTextColor={colors.textTertiary}
          multiline={field.multiline}
          style={[styles.input, { color: colors.text }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  title: { fontSize: typography.headline, fontWeight: '700', marginBottom: spacing.sm },
  desc: { fontSize: typography.body, marginBottom: spacing.xxl },
  fields: { gap: spacing.xl },
  fieldWrap: { gap: spacing.sm },
  label: { fontSize: typography.footnote, fontWeight: '600' },
  optionsRow: { flexDirection: 'row', gap: spacing.sm },
  optionBtn: { marginRight: spacing.sm },
  textInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  input: { fontSize: typography.body },
  generateBtn: { marginTop: spacing.xxl },
});
