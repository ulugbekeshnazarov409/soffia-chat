import { View, Text, Pressable, StyleSheet, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography, radius } from '@/constants/theme';
import { t } from '@/i18n';
import { useConversations, type ConversationGroup } from '@/hooks/useConversations';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { TOOLS } from '@/constants/tools';
import type { ToolKind } from '@/types';
import { useProfile } from '@/hooks/useProfile';
import { useUIStore } from '@/store/ui';
import { Plus, BookOpen, Settings, Search, X } from 'lucide-react-native';
import { hapticLight } from '@/services/haptics';
import { useState, useMemo } from 'react';
import Animated, { FadeIn } from 'react-native-reanimated';

const GROUP_LABELS: Record<ConversationGroup['key'], string> = {
  today: 'sidebar.today',
  yesterday: 'sidebar.yesterday',
  week: 'sidebar.pastWeek',
  older: 'sidebar.older',
};

export function Sidebar() {
  const { colors } = useTheme();
  const router = useRouter();
  const closeSidebar = useUIStore((s) => s.closeSidebar);
  const { profile } = useProfile();
  const { groups, isLoading } = useConversations();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return groups;
    const query = searchQuery.toLowerCase();
    return groups.map(group => ({
      ...group,
      items: group.items.filter(conv => 
        (conv.title ?? '').toLowerCase().includes(query)
      ),
    })).filter(group => group.items.length > 0);
  }, [groups, searchQuery]);

  const handleNewChat = () => {
    hapticLight();
    closeSidebar();
    router.replace('/(app)/(chat)');
  };

  const handleConversation = (id: string) => {
    hapticLight();
    closeSidebar();
    router.push(`/(app)/(chat)/chat/${id}`);
  };

  const handleTool = (kind: ToolKind) => {
    hapticLight();
    closeSidebar();
    router.push(`/(app)/(tools)/create/${kind}`);
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View style={styles.headerTop}>
            <Text style={[styles.logo, { color: colors.accent }]}>Soffia AI</Text>
            <Pressable 
              onPress={() => setSearchOpen(!searchOpen)}
              style={[styles.iconBtn, { backgroundColor: colors.card }]}
            >
              {searchOpen ? (
                <X size={18} color={colors.textSecondary} />
              ) : (
                <Search size={18} color={colors.textSecondary} />
              )}
            </Pressable>
          </View>
          
          {searchOpen && (
            <Animated.View entering={FadeIn.duration(200)} style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t('common.search')}
                placeholderTextColor={colors.textTertiary}
                style={[styles.searchInput, { color: colors.text }]}
                autoFocus
              />
            </Animated.View>
          )}

          <Pressable 
            onPress={handleNewChat} 
            style={[styles.newChatBtn, { backgroundColor: colors.accent }]}
          >
            <Plus size={18} color={colors.accentContrast} />
            <Text style={[styles.newChatText, { color: colors.accentContrast }]}>
              {t('chat.newChat')}
            </Text>
          </Pressable>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {isLoading ? (
            <View style={styles.skeletonWrap}>
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} height={40} style={{ marginBottom: 8 }} />
              ))}
            </View>
          ) : filteredGroups.length === 0 && !searchQuery ? (
            <Text style={[styles.empty, { color: colors.textTertiary }]}>
              {t('sidebar.noConversations')}
            </Text>
          ) : (
            filteredGroups.map((group) => (
              <View key={group.key} style={styles.group}>
                <Text style={[styles.groupLabel, { color: colors.textTertiary }]}>
                  {t(GROUP_LABELS[group.key])}
                </Text>
                {group.items.map((conv) => (
                  <Pressable
                    key={conv.id}
                    onPress={() => handleConversation(conv.id)}
                    style={({ pressed }) => [
                      styles.convItem,
                      { backgroundColor: pressed ? colors.card : 'transparent' },
                    ]}
                  >
                    <Text style={[styles.convTitle, { color: colors.text }]} numberOfLines={1}>
                      {conv.title || t('chat.newChat')}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ))
          )}

          {searchQuery && filteredGroups.length === 0 && (
            <Text style={[styles.empty, { color: colors.textTertiary }]}>
              No results found
            </Text>
          )}

          <View style={styles.section}>
            <Text style={[styles.groupLabel, { color: colors.textTertiary }]}>
              {t('sidebar.tools')}
            </Text>
            {TOOLS.map((tool) => (
              <Pressable
                key={tool.kind}
                onPress={() => handleTool(tool.kind)}
                style={({ pressed }) => [
                  styles.convItem,
                  { backgroundColor: pressed ? colors.card : 'transparent' },
                ]}
              >
                <Text style={[styles.convTitle, { color: colors.text }]} numberOfLines={1}>
                  {t(tool.titleKey)}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.section}>
            <Pressable
              onPress={() => { closeSidebar(); router.push('/(app)/(profile)/library'); }}
              style={({ pressed }) => [
                styles.convItem,
                { backgroundColor: pressed ? colors.card : 'transparent' },
              ]}
            >
              <BookOpen size={16} color={colors.textSecondary} />
              <Text style={[styles.convTitle, { color: colors.text }]}>{t('sidebar.library')}</Text>
            </Pressable>
            <Pressable
              onPress={() => { closeSidebar(); router.push('/(app)/(profile)/profile/settings'); }}
              style={({ pressed }) => [
                styles.convItem,
                { backgroundColor: pressed ? colors.card : 'transparent' },
              ]}
            >
              <Settings size={16} color={colors.textSecondary} />
              <Text style={[styles.convTitle, { color: colors.text }]}>{t('sidebar.settings')}</Text>
            </Pressable>
          </View>
        </ScrollView>

        <Pressable
          onPress={() => { closeSidebar(); router.push('/(app)/(profile)/profile'); }}
          style={[styles.footer, { borderTopColor: colors.border }]}
        >
          <Avatar uri={profile?.avatar} name={profile?.name} size={36} />
          <View style={styles.footerInfo}>
            <Text style={[styles.footerName, { color: colors.text }]} numberOfLines={1}>
              {profile?.name ?? ''}
            </Text>
            <Text style={[styles.footerPlan, { color: colors.textTertiary }]}>
              {profile?.plan === 'pro' ? 'Pro' : profile?.plan === 'premium' ? 'Premium' : 'Free'}
            </Text>
          </View>
        </Pressable>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  logo: { fontSize: typography.headline, fontWeight: '800' },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.footnote,
    paddingVertical: spacing.sm,
  },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  newChatText: { fontSize: typography.body, fontWeight: '600' },
  scroll: { flex: 1 },
  scrollContent: { paddingVertical: spacing.md },
  skeletonWrap: { paddingHorizontal: spacing.xl },
  empty: {
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    fontSize: typography.footnote,
  },
  group: { marginBottom: spacing.lg },
  section: { marginBottom: spacing.lg },
  groupLabel: {
    fontSize: typography.caption,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  convItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  convTitle: { fontSize: typography.footnote, flex: 1 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
  },
  footerInfo: { flex: 1 },
  footerName: { fontSize: typography.footnote, fontWeight: '600' },
  footerPlan: { fontSize: typography.caption },
});
