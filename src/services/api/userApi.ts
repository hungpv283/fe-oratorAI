import apiClient from './client';
import type { User, UpdateProfileRequest } from '@/types/user.types';
import type { ApiResponse } from '@/types/api.types';

const userApi = {
  getAllUsers: (params?: { page?: number; limit?: number; search?: string }) =>
    apiClient.get<{ success: boolean; data: User[]; pagination: unknown }>('/users', { params }),

  getProfile: () =>
    apiClient.get<{ success: boolean; data: User }>('/users/profile'),

  updateProfile: (data: UpdateProfileRequest) =>
    apiClient.put<ApiResponse<User>>('/users/profile', data),

  deleteUser: (userId: number) =>
    apiClient.delete<ApiResponse>(`/users/${userId}`),

  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiClient.post<ApiResponse<{ avatarUrl: string }>>('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getInstructorsByMajor: (majorCode?: string) =>
    apiClient.get<{ success: boolean; data: User[] }>('/users/instructors/by-major', {
      params: { majorCode },
    }),
};

export default userApi;
