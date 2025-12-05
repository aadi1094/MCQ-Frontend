import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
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

import { useAuth } from '../context/AuthContext';
import type { AppStackParamList } from '../navigation/types';
import { getDashboard, getUserStats } from '../services/mcq.service';
import type { DashboardData, SubjectSummary, UserStatsData } from '../types/mcq';

const palette = {
  background: '#F5F5FA',
  card: '#FFFFFF',
  border: '#E5E7EB',
  primary: '#2563EB',
  accent: '#22C55E',
  danger: '#EF4444',
  text: '#111827',
  muted: '#4B5563',
};

const SUBJECT_ICONS: Record<string, string> = {
  Chemistry: '🧪',
  Physics: '⚛️',
  Maths: '➗',
  Biology: '🧬',
};

export default function DashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<UserStatsData | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboard() {
      setLoading(true);
      setError(null);

      try {
        const response = await getDashboard();
        if (isMounted) {
          setDashboardData(response.data);
        }
      } catch (requestError) {
        if (isMounted) {
          const message =
            requestError instanceof Error ? requestError.message : 'Failed to load dashboard';
          setError(message);
          setDashboardData(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    async function fetchStats() {
      setStatsLoading(true);
      setStatsError(null);

      try {
        const response = await getUserStats();
        if (isMounted) {
          setStats(response.data);
        }
      } catch (requestError) {
        if (isMounted) {
          const message =
            requestError instanceof Error ? requestError.message : 'Failed to load stats';
          setStatsError(message);
          setStats(null);
        }
      } finally {
        if (isMounted) {
          setStatsLoading(false);
        }
      }
    }

    fetchDashboard();
    fetchStats();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalQuestions = dashboardData?.totalQuestions ?? 0;

  const sortedSubjects = useMemo(() => {
    if (!dashboardData) {
      return [] as SubjectSummary[];
    }

    return [...dashboardData.subjects].sort((a, b) => b.questionCount - a.questionCount);
  }, [dashboardData]);

  const clampPercent = (value: number | null | undefined) => {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return 0;
    }
    return Math.max(0, Math.min(100, Math.round(value)));
  };

  const accuracyPercent = clampPercent(stats?.overall?.accuracy);

  const handleNavigateToStats = () => {
    navigation.navigate('Stats');
  };

  const renderSubjectAccuracy = () => {
    if (statsError) {
      return <Text style={styles.errorText}>Could not load stats: {statsError}</Text>;
    }

    if (statsLoading && !stats) {
      return (
        <View style={styles.loaderRow}>
          <ActivityIndicator color={palette.primary} />
        </View>
      );
    }

    if (!stats || stats.perSubject.length === 0) {
      return <Text style={styles.mutedText}>Attempt some questions to unlock insights.</Text>;
    }

    return (
      <View style={styles.chipGrid}>
        {stats.perSubject.map((item) => (
          <View key={item.subject} style={styles.chip}>
            <Text style={styles.chipLabel}>{item.subject}</Text>
            <Text style={styles.chipValue}>{clampPercent(item.accuracy)}%</Text>
            <Text style={styles.chipMeta}>
              {item.correctAttempts}/{item.totalAttempts} correct
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderProgressBar = (subject: SubjectSummary) => {
    const ratio = totalQuestions > 0 ? subject.questionCount / totalQuestions : 0;
    const widthPercent = `${Math.min(ratio * 100, 100)}%` as `${number}%`;

    return (
      <View style={styles.subjectBarTrack}>
        <View style={[styles.subjectBarFill, { width: widthPercent }]} />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Hi, {user?.fullName ?? 'there'} 👋</Text>
          <Text style={styles.subheading}>Welcome to your MHT-CET dashboard</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardSubtitle}>Total questions available</Text>
          {loading ? (
            <ActivityIndicator color={palette.primary} style={styles.inlineLoader} />
          ) : (
            <Text style={styles.cardValue}>{totalQuestions.toLocaleString()}</Text>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Your performance</Text>
            {statsLoading && <ActivityIndicator size="small" color={palette.primary} />}
          </View>
          {statsError ? (
            <Text style={styles.errorText}>Could not load stats: {statsError}</Text>
          ) : stats ? (
            <>
              <View style={styles.metricRow}>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Attempts</Text>
                  <Text style={styles.metricValue}>{stats.overall.totalAttempts}</Text>
                </View>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Correct</Text>
                  <Text style={styles.metricValue}>{stats.overall.totalCorrect}</Text>
                </View>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Accuracy</Text>
                  <Text style={styles.metricValue}>{accuracyPercent}%</Text>
                </View>
              </View>
              <View style={styles.accuracyTrack}>
                <View style={[styles.accuracyFill, { width: `${accuracyPercent}%` }]} />
              </View>
              <Text style={styles.mutedText}>
                {stats.overall.totalCorrect}/{stats.overall.totalAttempts} correct answers
              </Text>
            </>
          ) : (
            <Text style={styles.mutedText}>Attempt questions to see your performance.</Text>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Your progress</Text>
            {statsLoading && stats && <ActivityIndicator size="small" color={palette.primary} />}
          </View>
          {renderSubjectAccuracy()}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleNavigateToStats}
            activeOpacity={0.9}
          >
            <Text style={styles.secondaryButtonText}>View detailed progress</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Subjects</Text>
          <Text style={styles.sectionSubtitle}>Tap to view chapters</Text>
        </View>

        {loading && !dashboardData ? (
          <View style={styles.stateCard}>
            <ActivityIndicator color={palette.primary} />
            <Text style={styles.mutedText}>Loading dashboard...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          sortedSubjects.map((subject) => (
            <TouchableOpacity
              key={subject.name}
              style={styles.subjectCard}
              onPress={() => navigation.navigate('Chapters', { subject: subject.name })}
              activeOpacity={0.9}
            >
              <View style={styles.subjectHeader}>
                <Text style={styles.subjectIcon}>{SUBJECT_ICONS[subject.name] ?? '📘'}</Text>
                <View style={styles.subjectInfo}>
                  <Text style={styles.subjectName}>{subject.name}</Text>
                  <Text style={styles.subjectMeta}>
                    {subject.questionCount.toLocaleString()} questions · Tap to view chapters
                  </Text>
                </View>
                <Text style={styles.subjectArrow}>›</Text>
              </View>
              {renderProgressBar(subject)}
            </TouchableOpacity>
          ))
        )}

        <TouchableOpacity style={styles.logoutButton} onPress={logout} activeOpacity={0.85}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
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
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    color: palette.text,
  },
  subheading: {
    color: palette.muted,
    marginTop: 6,
    fontSize: 15,
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 3,
  },
  cardSubtitle: {
    color: palette.muted,
    fontSize: 15,
  },
  cardValue: {
    fontSize: 38,
    fontWeight: '700',
    color: palette.text,
    marginTop: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: palette.text,
  },
  inlineLoader: {
    marginTop: 8,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#F8FAFF',
    borderRadius: 12,
    padding: 12,
  },
  metricLabel: {
    color: palette.muted,
    fontSize: 13,
    marginBottom: 4,
  },
  metricValue: {
    color: palette.text,
    fontSize: 20,
    fontWeight: '700',
  },
  accuracyTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#DBEAFE',
    overflow: 'hidden',
    marginBottom: 8,
  },
  accuracyFill: {
    height: '100%',
    backgroundColor: palette.primary,
  },
  mutedText: {
    color: palette.muted,
    fontSize: 14,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 12,
  },
  chip: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  chipLabel: {
    fontWeight: '600',
    color: palette.text,
    marginBottom: 2,
  },
  chipValue: {
    fontSize: 18,
    fontWeight: '700',
    color: palette.primary,
  },
  chipMeta: {
    fontSize: 12,
    color: palette.muted,
    marginTop: 2,
  },
  secondaryButton: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.primary,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: palette.primary,
    fontWeight: '600',
    fontSize: 15,
  },
  sectionHeader: {
    marginTop: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: palette.text,
  },
  sectionSubtitle: {
    color: palette.muted,
    marginTop: 4,
  },
  stateCard: {
    backgroundColor: palette.card,
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    marginBottom: 16,
  },
  subjectCard: {
    backgroundColor: palette.card,
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: 14,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  subjectIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 17,
    fontWeight: '600',
    color: palette.text,
  },
  subjectMeta: {
    color: palette.muted,
    fontSize: 13,
    marginTop: 2,
  },
  subjectArrow: {
    fontSize: 22,
    color: palette.muted,
    marginLeft: 8,
  },
  subjectBarTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#E0E7FF',
    overflow: 'hidden',
  },
  subjectBarFill: {
    height: '100%',
    backgroundColor: palette.primary,
  },
  loaderRow: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  errorText: {
    color: palette.danger,
    fontSize: 14,
  },
  logoutButton: {
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.danger,
    alignItems: 'center',
  },
  logoutText: {
    color: palette.danger,
    fontWeight: '600',
    fontSize: 15,
  },
});
