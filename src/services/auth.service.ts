import axios from 'axios';
import { AUTH_BASE_URL } from '../config';
import type { AuthResponse, ProfileResponse } from '../types/auth';
import { axiosInstance } from './http';

const FALLBACK_ERROR_MESSAGE = 'Something went wrong';

function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? FALLBACK_ERROR_MESSAGE;
  }

  return FALLBACK_ERROR_MESSAGE;
}

export async function register(
  fullName: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  try {
    const { data } = await axiosInstance.post<AuthResponse>(`${AUTH_BASE_URL}/register`, {
      fullName,
      email,
      password,
    });
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data } = await axiosInstance.post<AuthResponse>(`${AUTH_BASE_URL}/login`, {
      email,
      password,
    });
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function getProfile(): Promise<ProfileResponse> {
  try {
    const { data } = await axiosInstance.get<ProfileResponse>(`${AUTH_BASE_URL}/me`);
    return data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}
