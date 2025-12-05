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

import { getUserProgress } from '../services/mcq.service';
import type {
    SubjectChapterStats,
    SubjectChapterYearStats,
    UserProgressData,
} from '../types/mcq';

const palette = {
  background: '#F5F5FA',
  card: '#FFFFFF',
  border: '#E5E7EB',
  primary: '#2563EB',
  accent: '#22C55E',
  text: '#111827',
  muted: '#4B5563',
  danger: '#EF4444',
};

const clampPercent = (value: number | null | undefined) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 0;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
};

const formatAttempts = (correct: number, total: number) => {
  if (total === 0) {
    return '0/0 correct';
  }
  return `${correct}/${total} correct`;
};

const aggregateFromList = (list: { totalAttempts: number; correctAttempts: number }[]) => {
  return list.reduce(
    (acc, item) => {
      acc.totalAttempts += item.totalAttempts;
      acc.correctAttempts += item.correctAttempts;
      return acc;
    },
    { totalAttempts: 0, correctAttempts: 0 },
  );
};

export default function StatsScreen() {
  const [progress, setProgress] = useState<UserProgressData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedChapterSubjects, setExpandedChapterSubjects] = useState<Record<string, boolean>>({});
  const [expandedYearSubjects, setExpandedYearSubjects] = useState<Record<string, boolean>>({});
  const [expandedYearChapters, setExpandedYearChapters] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;

    const loadProgress = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getUserProgress();
        if (isMounted) {
          setProgress(response.data);
        }
      } catch (requestError) {
        if (isMounted) {
          const message =
            requestError instanceof Error ? requestError.message : 'Failed to load progress';
          setError(message);
          setProgress(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProgress();

    return () => {
      isMounted = false;
    };
  }, []);

  const chaptersBySubject = useMemo(() => {
    if (!progress) {
      return {} as Record<string, SubjectChapterStats[]>;
    }
    const grouped: Record<string, SubjectChapterStats[]> = {};
    progress.perSubjectChapter.forEach((item) => {
      if (!grouped[item.subject]) {
        grouped[item.subject] = [];
      }
      grouped[item.subject].push(item);
    });
    Object.keys(grouped).forEach((subject) => {
      grouped[subject].sort((a, b) => a.chapter.localeCompare(b.chapter));
    });
    return grouped;
  }, [progress]);

  const yearTree = useMemo(() => {
    if (!progress) {
      return {} as Record<string, Record<string, SubjectChapterYearStats[]>>;
    }
    const grouped: Record<string, Record<string, SubjectChapterYearStats[]>> = {};
    progress.perSubjectChapterYear.forEach((item) => {
      if (!grouped[item.subject]) {
        grouped[item.subject] = {};
      }
      if (!grouped[item.subject][item.chapter]) {
        grouped[item.subject][item.chapter] = [];
      }
      grouped[item.subject][item.chapter].push(item);
    });
    Object.keys(grouped).forEach((subject) => {
      Object.keys(grouped[subject]).forEach((chapter) => {
        grouped[subject][chapter].sort((a, b) => a.year.localeCompare(b.year));
      });
    });
    return grouped;
  }, [progress]);

  const toggleChapterSubject = (subject: string) => {
    setExpandedChapterSubjects((prev) => ({ ...prev, [subject]: !prev[subject] }));
  };

  const toggleYearSubject = (subjectKey: string) => {
    setExpandedYearSubjects((prev) => ({ ...prev, [subjectKey]: !prev[subjectKey] }));
  };

  const toggleYearChapter = (chapterKey: string) => {
    setExpandedYearChapters((prev) => ({ ...prev, [chapterKey]: !prev[chapterKey] }));
  };

  const overallPercent = clampPercent(progress?.overall?.accuracy);
  const hasAttempts = (progress?.overall.totalAttempts ?? 0) > 0;

  const renderChapterSections = () => {
    const entries = Object.entries(chaptersBySubject);
    if (entries.length === 0) {
      return <Text style={styles.mutedText}>No chapter attempts yet.</Text>;
    }

    return entries.map(([subject, chapters]) => {
      const totals = aggregateFromList(chapters);
      const accuracy = totals.totalAttempts > 0
        ? clampPercent((totals.correctAttempts / totals.totalAttempts) * 100)
        : 0;
      const isOpen = expandedChapterSubjects[subject];
      return (
        <View key={subject} style={styles.collapseGroup}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.collapseHeader}
            onPress={() => toggleChapterSubject(subject)}
          >
            <View>
              <Text style={styles.subjectName}>{subject}</Text>
              <Text style={styles.subjectMeta}>
                {formatAttempts(totals.correctAttempts, totals.totalAttempts)}
              </Text>
            </View>
            <View style={styles.collapseMeta}>
              <Text style={styles.subjectAccuracy}>{accuracy}%</Text>
              <Text style={styles.collapseArrow}>{isOpen ? '▲' : '▼'}</Text>
            </View>
          </TouchableOpacity>
          {isOpen && (
            <View style={styles.collapseBody}>
              {chapters.map((chapter) => (
                <View key={`${subject}-${chapter.chapter}`} style={styles.chapterRow}>
                  <View>
                    <Text style={styles.chapterName}>{chapter.chapter}</Text>
                    <Text style={styles.chapterMeta}>
                      {formatAttempts(chapter.correctAttempts, chapter.totalAttempts)}
                    </Text>
                  </View>
                  <Text style={styles.chapterAccuracy}>{clampPercent(chapter.accuracy)}%</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      );
    });
  };

  const renderYearSections = () => {
    const entries = Object.entries(yearTree);
    if (entries.length === 0) {
      return <Text style={styles.mutedText}>No year-wise attempts yet.</Text>;
    }

    return entries.map(([subject, chapters]) => {
      const subjectKey = `year-${subject}`;
      const subjectYearEntries = Object.values(chapters).reduce<SubjectChapterYearStats[]>(
        (acc, items) => acc.concat(items),
        [],
      );
      const subjectTotals = aggregateFromList(subjectYearEntries);
      const subjectAccuracy = subjectTotals.totalAttempts > 0
        ? clampPercent((subjectTotals.correctAttempts / subjectTotals.totalAttempts) * 100)
        : 0;
      const subjectOpen = expandedYearSubjects[subjectKey];

      return (
        <View key={subjectKey} style={styles.collapseGroup}>
          <TouchableOpacity
            style={styles.collapseHeader}
            activeOpacity={0.85}
            onPress={() => toggleYearSubject(subjectKey)}
          >
            <View>
              <Text style={styles.subjectName}>{subject}</Text>
              <Text style={styles.subjectMeta}>
                {formatAttempts(subjectTotals.correctAttempts, subjectTotals.totalAttempts)}
              </Text>
            </View>
            <View style={styles.collapseMeta}>
              <Text style={styles.subjectAccuracy}>{subjectAccuracy}%</Text>
              <Text style={styles.collapseArrow}>{subjectOpen ? '▲' : '▼'}</Text>
            </View>
          </TouchableOpacity>
          {subjectOpen && (
            <View style={styles.yearSubjectBody}>
              {Object.entries(chapters).map(([chapterName, years]) => {
                const chapterKey = `${subjectKey}-${chapterName}`;
                const chapterTotals = aggregateFromList(years);
                const chapterAccuracy = chapterTotals.totalAttempts > 0
                  ? clampPercent((chapterTotals.correctAttempts / chapterTotals.totalAttempts) * 100)
                  : 0;
                const chapterOpen = expandedYearChapters[chapterKey];

                return (
                  <View key={chapterKey} style={styles.nestedChapterGroup}>
                    <TouchableOpacity
                      style={styles.nestedHeader}
                      activeOpacity={0.85}
                      onPress={() => toggleYearChapter(chapterKey)}
                    >
                      <View>
                        <Text style={styles.chapterName}>{chapterName}</Text>
                        <Text style={styles.chapterMeta}>
                          {formatAttempts(chapterTotals.correctAttempts, chapterTotals.totalAttempts)}
                        </Text>
                      </View>
                      <View style={styles.collapseMeta}>
                        <Text style={styles.chapterAccuracy}>{chapterAccuracy}%</Text>
                        <Text style={styles.collapseArrow}>{chapterOpen ? '▲' : '▼'}</Text>
                      </View>
                    </TouchableOpacity>
                    {chapterOpen && (
                      <View style={styles.yearList}>
                        {years.map((entry) => (
                          <View key={`${chapterKey}-${entry.year}`} style={styles.yearRow}>
                            <Text style={styles.yearLabel}>{entry.year}</Text>
                            <View style={styles.yearMeta}>
                              <Text style={styles.yearAccuracy}>{clampPercent(entry.accuracy)}%</Text>
                              <Text style={styles.yearAttempts}>
                                {formatAttempts(entry.correctAttempts, entry.totalAttempts)}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      );
    });
  };

  let content: React.ReactNode;
  if (loading) {
    content = (
      <View style={styles.stateCard}>
        <ActivityIndicator color={palette.primary} />
        <Text style={styles.stateText}>Loading progress...</Text>
      </View>
    );
  } else if (error) {
    content = (
      <View style={styles.stateCard}>
        <Text style={styles.errorText}>Could not load stats: {error}</Text>
      </View>
    );
  } else if (!progress || !hasAttempts) {
    content = (
      <View style={styles.stateCard}>
        <Text style={styles.stateText}>
          You haven't attempted any questions yet. Start practicing to see your stats here.
        </Text>
      </View>
    );
  } else {
    content = (
      <>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Overall performance</Text>
          <View style={styles.metricRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Total attempts</Text>
              <Text style={styles.metricValue}>{progress.overall.totalAttempts}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Correct</Text>
              <Text style={styles.metricValue}>{progress.overall.totalCorrect}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Accuracy</Text>
              <Text style={styles.metricValue}>{overallPercent}%</Text>
            </View>
          </View>
          <View style={styles.accuracyBarTrack}>
            <View style={[styles.accuracyBarFill, { width: `${overallPercent}%` }]} />
          </View>
          <Text style={styles.accuracyCaption}>
            {formatAttempts(progress.overall.totalCorrect, progress.overall.totalAttempts)}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>By subject</Text>
          {progress.perSubject.length === 0 ? (
            <Text style={styles.mutedText}>No subject attempts yet.</Text>
          ) : (
            progress.perSubject.map((item) => (
              <View key={item.subject} style={styles.subjectRow}>
                <View>
                  <Text style={styles.subjectName}>{item.subject}</Text>
                  <Text style={styles.subjectMeta}>
                    {formatAttempts(item.correctAttempts, item.totalAttempts)}
                  </Text>
                </View>
                <Text style={styles.subjectAccuracy}>{clampPercent(item.accuracy)}%</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>By chapter</Text>
          {renderChapterSections()}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>By year</Text>
          {renderYearSections()}
        </View>
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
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
    gap: 16,
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: palette.text,
    marginBottom: 16,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
    backgroundColor: '#F8FAFF',
  },
  metricLabel: {
    color: palette.muted,
    marginBottom: 6,
    fontSize: 13,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '700',
    color: palette.text,
  },
  accuracyBarTrack: {
    height: 12,
    backgroundColor: '#DBEAFE',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 8,
  },
  accuracyBarFill: {
    height: '100%',
    backgroundColor: palette.primary,
  },
  accuracyCaption: {
    textAlign: 'center',
    color: palette.muted,
    fontSize: 13,
  },
  mutedText: {
    color: palette.muted,
    fontSize: 14,
  },
  subjectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.border,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: palette.text,
  },
  subjectMeta: {
    fontSize: 13,
    color: palette.muted,
  },
  subjectAccuracy: {
    color: palette.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  collapseGroup: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  collapseHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  collapseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  collapseArrow: {
    marginLeft: 8,
    color: palette.muted,
    fontSize: 12,
  },
  collapseBody: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  chapterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.border,
  },
  chapterName: {
    fontSize: 15,
    fontWeight: '600',
    color: palette.text,
  },
  chapterMeta: {
    fontSize: 12,
    color: palette.muted,
  },
  chapterAccuracy: {
    color: palette.accent,
    fontSize: 18,
    fontWeight: '700',
  },
  yearSubjectBody: {
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  nestedChapterGroup: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    marginTop: 12,
    overflow: 'hidden',
    backgroundColor: '#FDFDFE',
  },
  nestedHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  yearList: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  yearRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.border,
  },
  yearLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: palette.text,
  },
  yearAccuracy: {
    color: palette.primary,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'right',
  },
  yearAttempts: {
    fontSize: 12,
    textAlign: 'right',
    color: palette.muted,
  },
  yearMeta: {
    alignItems: 'flex-end',
  },
  stateCard: {
    backgroundColor: palette.card,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
  },
  stateText: {
    textAlign: 'center',
    marginTop: 8,
    color: palette.muted,
  },
  errorText: {
    color: palette.danger,
    textAlign: 'center',
  },
});
