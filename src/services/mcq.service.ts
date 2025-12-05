import axios from 'axios';
import { MCQ_BASE_URL } from '../config';
import type {
    ChaptersResponse,
    DashboardResponse,
    QuestionsResponse,
    SubmitAnswerPayload,
    SubmitAnswerResponse,
    UserProgressResponse,
    UserStatsResponse,
    YearsResponse,
} from '../types/mcq';
import { axiosInstance } from './http';

const FALLBACK_ERROR_MESSAGE = 'Failed to load dashboard';
const CHAPTERS_ERROR_MESSAGE = 'Failed to load chapters';
const YEARS_ERROR_MESSAGE = 'Failed to load data';
const QUESTIONS_ERROR_MESSAGE = 'Failed to load data';

export async function getDashboard(): Promise<DashboardResponse> {
  try {
    const response = await axiosInstance.get<DashboardResponse>(`${MCQ_BASE_URL}/dashboard`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? FALLBACK_ERROR_MESSAGE);
    }

    throw new Error(FALLBACK_ERROR_MESSAGE);
  }
}

export async function getChaptersBySubject(subject: string): Promise<ChaptersResponse> {
  try {
    const response = await axiosInstance.get<ChaptersResponse>(
      `${MCQ_BASE_URL}/subjects/${encodeURIComponent(subject)}/chapters`,
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? CHAPTERS_ERROR_MESSAGE);
    }

    throw new Error(CHAPTERS_ERROR_MESSAGE);
  }
}

export async function getYearsBySubjectAndChapter(
  subject: string,
  chapter: string,
): Promise<YearsResponse> {
  try {
    const response = await axiosInstance.get<YearsResponse>(
      `${MCQ_BASE_URL}/subjects/${encodeURIComponent(subject)}/chapters/${encodeURIComponent(
        chapter,
      )}/years`,
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? YEARS_ERROR_MESSAGE);
    }

    throw new Error(YEARS_ERROR_MESSAGE);
  }
}

export async function getQuestionsBySubjectAndChapter(
  subject: string,
  chapter: string,
): Promise<QuestionsResponse> {
  try {
    const response = await axiosInstance.get<QuestionsResponse>(
      `${MCQ_BASE_URL}/subjects/${encodeURIComponent(subject)}/chapters/${encodeURIComponent(
        chapter,
      )}/questions`,
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? QUESTIONS_ERROR_MESSAGE);
    }

    throw new Error(QUESTIONS_ERROR_MESSAGE);
  }
}

export async function getQuestionsBySubjectChapterAndYear(
  subject: string,
  chapter: string,
  year: string,
): Promise<QuestionsResponse> {
  try {
    const response = await axiosInstance.get<QuestionsResponse>(
      `${MCQ_BASE_URL}/subjects/${encodeURIComponent(subject)}/chapters/${encodeURIComponent(
        chapter,
      )}/years/${encodeURIComponent(year)}/questions`,
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Failed to load year-wise questions');
    }

    throw new Error('Failed to load year-wise questions');
  }
}

export async function submitAnswer(payload: SubmitAnswerPayload): Promise<SubmitAnswerResponse> {
  try {
    const response = await axiosInstance.post<SubmitAnswerResponse>(`${MCQ_BASE_URL}/answer`, payload);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Failed to submit answer');
    }

    throw new Error('Failed to submit answer');
  }
}

export async function getUserStats(): Promise<UserStatsResponse> {
  try {
    const response = await axiosInstance.get<UserStatsResponse>(`${MCQ_BASE_URL}/me/stats`);
    return response.data;
  } catch (error: any) {
    const message = error?.response?.data?.message ?? 'Failed to load stats';
    throw new Error(message);
  }
}

export async function getUserProgress(): Promise<UserProgressResponse> {
  try {
    const response = await axiosInstance.get<UserProgressResponse>(`${MCQ_BASE_URL}/me/progress`);
    return response.data;
  } catch (error: any) {
    const message = error?.response?.data?.message ?? 'Failed to load progress';
    throw new Error(message);
  }
}
