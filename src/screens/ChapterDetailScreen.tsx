import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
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
import { getYearsBySubjectAndChapter } from '../services/mcq.service';

const palette = {
  background: '#F5F5FA',
  card: '#FFFFFF',
  border: '#E5E7EB',
  primary: '#2563EB',
  primarySoft: '#E0ECFF',
  text: '#111827',
  muted: '#4B5563',
  danger: '#EF4444',
};

export type ChapterDetailScreenProps = NativeStackScreenProps<AppStackParamList, 'ChapterDetail'>;

export default function ChapterDetailScreen({ route, navigation }: ChapterDetailScreenProps) {
  const { subject, chapter } = route.params;
  const [years, setYears] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchYears() {
      setLoading(true);
      setError(null);
      try {
        const response = await getYearsBySubjectAndChapter(subject, chapter);
        if (isMounted) {
          setYears(response.data);
        }
      } catch (requestError) {
        if (isMounted) {
          const message =
            requestError instanceof Error ? requestError.message : 'Failed to load years';
          setError(message);
          setYears([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchYears();

    return () => {
      isMounted = false;
    };
  }, [chapter, subject]);

  const handleSolveAll = () => {
    navigation.navigate('Questions', {
      subject,
      chapter,
      mode: 'all',
    });
  };

  const handleSolveByYear = (year: string) => {
    navigation.navigate('Questions', {
      subject,
      chapter,
      mode: 'year',
      year,
    });
  };

  const renderYearContent = () => {
    if (loading) {
      return (
        <View style={styles.stateCard}>
          <ActivityIndicator color={palette.primary} />
          <Text style={styles.stateText}>Loading years...</Text>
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

    if (years.length === 0) {
      return (
        <View style={styles.stateCard}>
          <Text style={styles.stateText}>No specific years available for this chapter.</Text>
        </View>
      );
    }

    return (
      <View style={styles.yearGrid}>
        {years.map((year, index) => (
          <TouchableOpacity
            key={`${year}-${index}`}
            style={styles.yearPill}
            onPress={() => handleSolveByYear(year)}
          >
            <Text style={styles.yearText}>{year}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{chapter}</Text>
          <Text style={styles.cardSubtitle}>Subject: {subject}</Text>
          <Text style={styles.cardBody}>Choose how you want to practice this chapter.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Full chapter practice</Text>
          <Text style={styles.sectionSubtitle}>Solve every question from this chapter.</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleSolveAll}
            activeOpacity={0.9}
          >
            <Text style={styles.primaryButtonText}>Start full practice</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Practice by year</Text>
          <Text style={styles.sectionSubtitle}>Focus on a specific year's papers.</Text>
          {renderYearContent()}
        </View>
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
    gap: 16,
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: palette.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    color: palette.muted,
    marginBottom: 12,
  },
  cardBody: {
    color: palette.muted,
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: palette.text,
  },
  sectionSubtitle: {
    color: palette.muted,
    marginTop: 4,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: palette.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  stateCard: {
    backgroundColor: '#F8FAFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
  },
  stateText: {
    color: palette.muted,
    marginTop: 8,
    textAlign: 'center',
  },
  errorText: {
    color: palette.danger,
  },
  yearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  yearPill: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: palette.primarySoft,
  },
  yearText: {
    color: palette.primary,
    fontWeight: '600',
  },
});
