import apiClient from './client';
import type { ApiResponse } from '@/types/api.types';

const enrollmentApi = {
  joinClass: (enrollKey: string) =>
    apiClient.post<ApiResponse>('/enrollments/join', { enrollKey }),

  getMyClasses: () =>
    apiClient.get<{ success: boolean; data: unknown[] }>('/me/classes'),

  enrollTopic: (topicId: number) =>
    apiClient.post<ApiResponse>(`/enrollments/topics/${topicId}`),

  dropTopic: (topicId: number) =>
    apiClient.delete<ApiResponse>(`/enrollments/topics/${topicId}`),

  listMyTopics: () =>
    apiClient.get<{ success: boolean; data: unknown[] }>('/enrollments/me/topics'),
};

export default enrollmentApi;
