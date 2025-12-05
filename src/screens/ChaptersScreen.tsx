import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import type { AppStackParamList } from '../navigation/types';
import { getChaptersBySubject } from '../services/mcq.service';

const palette = {
  background: '#F5F5FA',
  card: '#FFFFFF',
  border: '#E5E7EB',
  text: '#111827',
  muted: '#4B5563',
  primary: '#2563EB',
};

export type ChaptersScreenProps = NativeStackScreenProps<AppStackParamList, 'Chapters'>;

export default function ChaptersScreen({ route, navigation }: ChaptersScreenProps) {
  const { subject } = route.params;
  const [chapters, setChapters] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchChapters() {
      setLoading(true);
      setError(null);
      try {
        const response = await getChaptersBySubject(subject);
        if (isMounted) {
          setChapters(response.data);
        }
      } catch (requestError) {
        if (isMounted) {
          const message =
            requestError instanceof Error ? requestError.message : 'Failed to load chapters';
          setError(message);
          setChapters([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchChapters();

    return () => {
      isMounted = false;
    };
  }, [subject]);

  const content = useMemo(() => {
    if (loading) {
      return (
        <View style={styles.stateCard}>
          <ActivityIndicator color={palette.primary} />
          <Text style={styles.stateText}>Loading chapters...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.stateCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      );
    }

    if (chapters.length === 0) {
      return (
        <View style={styles.stateCard}>
          <Text style={styles.stateText}>No chapters available.</Text>
        </View>
      );
    }

    return (
      <View style={styles.cardList}>
        {chapters.map((item) => (
          <TouchableOpacity
            key={item}
            style={styles.chapterCard}
            onPress={() =>
              navigation.navigate('ChapterDetail', {
                subject,
                chapter: item,
              })
            }
          >
            <View>
              <Text style={styles.chapterName}>{item}</Text>
              <Text style={styles.chapterSubtitle}>Tap to start practicing</Text>
            </View>
            <Text style={styles.chapterChevron}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }, [chapters, error, loading]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{subject} – Chapters</Text>
          <Text style={styles.subtitle}>Choose a chapter to practice</Text>
        </View>
        {content}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: palette.text,
    marginBottom: 6,
  },
  subtitle: {
    color: palette.muted,
    fontSize: 15,
  },
  cardList: {
    gap: 14,
  },
  chapterCard: {
    backgroundColor: palette.card,
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  chapterName: {
    fontSize: 17,
    fontWeight: '600',
    color: palette.text,
  },
  chapterSubtitle: {
    color: palette.muted,
    marginTop: 4,
    fontSize: 13,
  },
  chapterChevron: {
    fontSize: 24,
    color: palette.primary,
    marginLeft: 12,
  },
  stateCard: {
    backgroundColor: palette.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  stateText: {
    marginTop: 8,
    color: palette.muted,
    textAlign: 'center',
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
  },
});
