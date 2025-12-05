export interface SubjectSummary {
  name: string;
  questionCount: number;
}

export interface DashboardData {
  totalQuestions: number;
  subjects: SubjectSummary[];
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardData;
}

export interface ChaptersResponse {
  success: boolean;
  data: string[];
}

export interface YearsResponse {
  success: boolean;
  data: string[];
}

export interface Question {
  _id: string;
  question: string;
  sourceFile: string;
  subject: string;
  chapter: string;
  correctanswrs: string;
  options: string[];
  year: string;
}

export interface QuestionsResponse {
  success: boolean;
  data: Question[];
}

export interface SubmitAnswerPayload {
  questionId: string;
  selectedOption: string;
}

export interface SubmitAnswerData {
  isCorrect: boolean;
  correctAnswer: string;
  questionId: string;
}

export interface SubmitAnswerResponse {
  success: boolean;
  data: SubmitAnswerData;
}

export interface OverallStats {
  totalAttempts: number;
  totalCorrect: number;
  accuracy: number;
}

export interface SubjectStats {
  totalAttempts: number;
  correctAttempts: number;
  subject: string;
  accuracy: number;
}

export interface SubjectChapterStats {
  totalAttempts: number;
  correctAttempts: number;
  subject: string;
  chapter: string;
  accuracy: number;
}

export interface SubjectChapterYearStats {
  totalAttempts: number;
  correctAttempts: number;
  subject: string;
  chapter: string;
  year: string;
  accuracy: number;
}

export interface UserStatsData {
  overall: OverallStats;
  perSubject: SubjectStats[];
  perSubjectChapter: SubjectChapterStats[];
}

export interface UserStatsResponse {
  success: boolean;
  data: UserStatsData;
}

export interface UserProgressData {
  overall: OverallStats;
  perSubject: SubjectStats[];
  perSubjectChapter: SubjectChapterStats[];
  perSubjectChapterYear: SubjectChapterYearStats[];
}

export interface UserProgressResponse {
  success: boolean;
  data: UserProgressData;
}
