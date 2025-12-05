import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type { AppStackParamList } from '../navigation/types';
import {
    getQuestionsBySubjectAndChapter,
    getQuestionsBySubjectChapterAndYear,
    submitAnswer,
} from '../services/mcq.service';
import type { Question } from '../types/mcq';

const attemptedQuestionsCache = new Set<string>();

const palette = {
  background: '#F5F5FA',
  card: '#FFFFFF',
  border: '#E5E7EB',
  primary: '#2563EB',
  primarySoft: '#E0ECFF',
  accent: '#22C55E',
  accentSoft: '#DCFCE7',
  danger: '#EF4444',
  dangerSoft: '#FEE2E2',
  text: '#111827',
  muted: '#4B5563',
};

export type QuestionsScreenProps = NativeStackScreenProps<AppStackParamList, 'Questions'>;

export default function QuestionsScreen({ route, navigation }: QuestionsScreenProps) {
  const { subject, chapter, mode, year } = route.params;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerLocked, setIsAnswerLocked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [submittedMap, setSubmittedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;

    async function fetchQuestions() {
      setLoading(true);
      setError(null);
      try {
        const response =
          mode === 'year' && year
            ? await getQuestionsBySubjectChapterAndYear(subject, chapter, year)
            : await getQuestionsBySubjectAndChapter(subject, chapter);

        if (isMounted) {
          setQuestions(response.data);
          setCurrentIndex(0);
          setSelectedOption(null);
          setIsAnswerLocked(false);
          setIsCorrect(null);
          const cachedMap = response.data.reduce<Record<string, boolean>>((map, item) => {
            if (attemptedQuestionsCache.has(item._id)) {
              map[item._id] = true;
            }
            return map;
          }, {});
          setSubmittedMap(cachedMap);
        }
      } catch (requestError) {
        if (isMounted) {
          const message =
            requestError instanceof Error ? requestError.message : 'Failed to load questions';
          setError(message);
          setQuestions([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchQuestions();

    return () => {
      isMounted = false;
    };
  }, [chapter, mode, subject, year]);

  const question = questions[currentIndex];

  const handleNext = () => {
    if (!isAnswerLocked) {
      return;
    }

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerLocked(false);
      setIsCorrect(null);
    } else {
      navigation.goBack();
    }
  };

  const getOptionStyle = (option: string) => {
    if (!question) {
      return styles.optionButton;
    }

    const isSelected = selectedOption === option;

    if (!isAnswerLocked) {
      return [styles.optionButton, isSelected && styles.optionSelected];
    }

    const isCorrectOption = option === question.correctanswrs;
    if (isCorrectOption) {
      return [styles.optionButton, styles.optionCorrect];
    }

    if (isSelected) {
      return [styles.optionButton, styles.optionIncorrect];
    }

    return styles.optionButton;
  };

  const persistAnswer = async (questionId: string, option: string) => {
    if (submittedMap[questionId]) {
      return;
    }

    try {
      await submitAnswer({ questionId, selectedOption: option });
      attemptedQuestionsCache.add(questionId);
      setSubmittedMap((prev) => ({ ...prev, [questionId]: true }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to submit answer';
      if (message.toLowerCase().includes('already attempted')) {
        attemptedQuestionsCache.add(questionId);
        setSubmittedMap((prev) => ({ ...prev, [questionId]: true }));
      } else {
        console.warn('Submit error:', message);
      }
    }
  };

  const handleSelectOption = async (option: string) => {
    if (!question || isAnswerLocked) {
      return;
    }

    setSelectedOption(option);
    const correct = option.trim() === question.correctanswrs.trim();
    setIsCorrect(correct);
    setIsAnswerLocked(true);
    await persistAnswer(question._id, option);
  };

  const handleSaveAndExit = async () => {
    if (question && selectedOption && !submittedMap[question._id]) {
      await persistAnswer(question._id, selectedOption);
    }
    navigation.goBack();
  };

  const renderFeedback = () => {
    if (!isAnswerLocked || isCorrect === null || !question) {
      return null;
    }

    if (isCorrect) {
      return <Text style={styles.feedbackCorrect}>Correct ✅</Text>;
    }

    return (
      <Text style={styles.feedbackIncorrect}>
        Incorrect ❌ – correct answer is: {question.correctanswrs}
      </Text>
    );
  };

  const headerLabel = mode === 'year' && year ? `Year: ${year}` : 'All questions';

  let content: React.ReactNode;
  if (loading) {
    content = (
      <View style={styles.stateCard}>
        <ActivityIndicator color={palette.primary} />
        <Text style={styles.stateText}>Loading questions...</Text>
      </View>
    );
  } else if (error) {
    content = (
      <View style={styles.stateCard}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  } else if (questions.length === 0) {
    content = (
      <View style={styles.stateCard}>
        <Text style={styles.stateText}>No questions found for this selection.</Text>
      </View>
    );
  } else if (!question) {
    content = null;
  } else {
    const isLastQuestion = currentIndex === questions.length - 1;
    const nextLabel = isLastQuestion ? 'Finish' : 'Next question';

    content = (
      <View style={styles.contentSection}>
        <View style={styles.header}>
          <Text style={styles.breadcrumb}>{`${subject} · ${chapter}`}</Text>
          <Text style={styles.mutedText}>{headerLabel}</Text>
          <Text style={styles.progressText}>
            Question {currentIndex + 1} of {questions.length}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.questionText}>{question.question}</Text>
          <View style={styles.optionsContainer}>
            {question.options.map((option) => (
              <Pressable
                key={`${question._id}-${option}`}
                style={getOptionStyle(option)}
                onPress={() => handleSelectOption(option)}
              >
                <Text style={styles.optionLabel}>{option}</Text>
              </Pressable>
            ))}
          </View>
          {renderFeedback()}
          <Text style={styles.metaText}>Year: {question.year}</Text>
        </View>

        <Pressable
          style={[styles.primaryButton, !isAnswerLocked && styles.buttonDisabled]}
          onPress={handleNext}
          disabled={!isAnswerLocked}
        >
          <Text style={styles.primaryButtonText}>{nextLabel}</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={handleSaveAndExit}>
          <Text style={styles.secondaryButtonText}>Save & Exit</Text>
        </Pressable>
      </View>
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
  },
  contentSection: {
    flex: 1,
  },
  header: {
    marginBottom: 20,
  },
  breadcrumb: {
    color: palette.muted,
    fontSize: 14,
    marginBottom: 4,
  },
  mutedText: {
    color: palette.muted,
    fontSize: 14,
  },
  progressText: {
    marginTop: 6,
    color: palette.primary,
    fontWeight: '600',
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
    marginBottom: 20,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: palette.text,
    marginBottom: 16,
  },
  optionsContainer: {
    marginBottom: 12,
  },
  optionButton: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: palette.card,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: palette.border,
  },
  optionLabel: {
    fontSize: 15,
    color: palette.text,
  },
  optionSelected: {
    borderColor: palette.primary,
    backgroundColor: palette.primarySoft,
  },
  optionCorrect: {
    backgroundColor: palette.accentSoft,
    borderColor: palette.accent,
  },
  optionIncorrect: {
    backgroundColor: palette.dangerSoft,
    borderColor: palette.danger,
  },
  metaText: {
    fontSize: 13,
    color: palette.muted,
    marginTop: 12,
  },
  feedbackCorrect: {
    color: palette.accent,
    fontWeight: '600',
    marginBottom: 8,
  },
  feedbackIncorrect: {
    color: palette.danger,
    fontWeight: '600',
    marginBottom: 8,
  },
  primaryButton: {
    backgroundColor: palette.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  secondaryButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.primary,
  },
  secondaryButtonText: {
    color: palette.primary,
    fontWeight: '600',
    fontSize: 16,
  },
  stateCard: {
    backgroundColor: palette.card,
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
  },
  stateText: {
    marginTop: 8,
    color: palette.muted,
    textAlign: 'center',
  },
  errorText: {
    color: palette.danger,
    textAlign: 'center',
  },
});
