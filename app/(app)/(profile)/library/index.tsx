import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { t } from '@/i18n';
import { useDocuments } from '@/hooks/useDocuments';
import { Skeleton } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BookOpen, Star, Trash2 } from 'lucide-react-native';
import { db } from '@/lib/instant';
import { hapticLight } from '@/services/haptics';
import type { Document } from '@/lib/instant';

export default function LibraryScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { documents, isLoading } = useDocuments();

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>{t('library.title')}</Text>
        </View>
        <View style={styles.skeletonWrap}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={80} style={{ marginBottom: 12 }} />
          ))}
        </View>
      </View>
    );
  }

  if (documents.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>{t('library.title')}</Text>
        </View>
        <View style={styles.empty}>
          <BookOpen size={48} color={colors.textTertiary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('library.empty')}
          </Text>
          <Button variant="primary" onPress={() => router.replace('/(app)/(chat)')}>
            {t('library.emptyAction')}
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('library.title')}</Text>
      </View>
      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DocumentCard document={item} />
        )}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

function DocumentCard({ document }: { document: Document }) {
  const { colors } = useTheme();
  const router = useRouter();

  const toggleFav = async () => {
    hapticLight();
    await db.transact(
      db.tx.documents[document.id].update({ favorited: !document.favorited }),
    );
  };

  const remove = async () => {
    hapticLight();
    await db.transact(db.tx.documents[document.id].delete());
  };

  return (
    <Card style={styles.card}>
      <Pressable onPress={() => router.push(`/(app)/(profile)/library/${document.id}`)}>
        <Text style={[styles.docTitle, { color: colors.text }]} numberOfLines={2}>
          {document.title}
        </Text>
        <Text style={[styles.docType, { color: colors.textSecondary }]}>
          {document.type}
        </Text>
      </Pressable>
      <View style={styles.actions}>
        <Pressable onPress={toggleFav} hitSlop={8}>
          <Star
            size={18}
            color={document.favorited ? colors.accent : colors.textTertiary}
            fill={document.favorited ? colors.accent : 'transparent'}
          />
        </Pressable>
        <Pressable onPress={remove} hitSlop={8}>
          <Trash2 size={18} color={colors.textTertiary} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.xxl, paddingBottom: spacing.lg },
  title: { fontSize: typography.headline, fontWeight: '700' },
  skeletonWrap: { flex: 1, padding: spacing.xl },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg, padding: spacing.xl },
  emptyText: { fontSize: typography.body, textAlign: 'center' },
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl },
  card: { marginBottom: spacing.md, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  docTitle: { fontSize: typography.body, fontWeight: '600', flex: 1 },
  docType: { fontSize: typography.caption, marginTop: 4 },
  actions: { flexDirection: 'row', gap: spacing.md },
});
