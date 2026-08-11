import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { spacing, typography } from '@/constants/theme';
import { useDocument } from '@/hooks/useDocuments';
import { Skeleton } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui/Card';

export default function LibraryDetailScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { document, isLoading } = useDocument(id);

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <Skeleton height={24} width={200} style={{ marginBottom: 16 }} />
        <Skeleton height={200} />
      </View>
    );
  }

  if (!document) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.text }}>Document not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.scroll}>
      <Text style={[styles.title, { color: colors.text }]}>{document.title}</Text>
      <Text style={[styles.type, { color: colors.textSecondary }]}>{document.type}</Text>
      <Card style={styles.card}>
        <Text style={[styles.body, { color: colors.text }]} selectable>
          {document.content}
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: spacing.xl },
  title: { fontSize: typography.headline, fontWeight: '700', marginBottom: spacing.sm },
  type: { fontSize: typography.footnote, marginBottom: spacing.xl },
  card: {},
  body: { fontSize: typography.body, lineHeight: typography.body * 1.6 },
});
