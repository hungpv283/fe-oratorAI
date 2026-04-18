import apiClient from './client';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterInstructorRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  AuthUser,
} from '@/types/auth.types';
import type { ApiResponse } from '@/types/api.types';

const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<LoginResponse>('/auth/login', data),

  register: (data: RegisterRequest) =>
    apiClient.post<ApiResponse>('/auth/register', data),

  registerInstructor: (data: RegisterInstructorRequest) =>
    apiClient.post<ApiResponse>('/auth/register-instructor', data),

  logout: () =>
    apiClient.post<ApiResponse>('/auth/logout'),

  verifyEmail: (token: string) =>
    apiClient.get<ApiResponse>(`/auth/verify-email?token=${token}`),

  resendVerification: (email: string) =>
    apiClient.post<ApiResponse>('/auth/resend-verification', { email }),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient.post<ApiResponse>('/auth/forgot-password', data),

  resetPassword: (data: ResetPasswordRequest) =>
    apiClient.post<ApiResponse>('/auth/reset-password', data),

  refreshToken: () =>
    apiClient.post<LoginResponse>('/auth/refresh-token'),

  getProfile: () =>
    apiClient.get<{ success: boolean; user: AuthUser }>('/auth/profile'),

  changePassword: (data: ChangePasswordRequest) =>
    apiClient.post<ApiResponse>('/auth/change-password', data),
};

export default authApi;
