import apiClient from './client';
import type { Class, CreateClassRequest, UpdateClassRequest, EnrollKey, Group, UploadPermission } from '@/types/class.types';
import type { Topic, CreateTopicRequest } from '@/types/course.types';
import type { ApiResponse } from '@/types/api.types';
import type { User } from '@/types/user.types';

const classApi = {
  getAllClasses: (params?: { page?: number; limit?: number; search?: string }) =>
    apiClient.get<{ success: boolean; data: Class[] }>('/classes', { params }),

  getClassById: (classId: number) =>
    apiClient.get<{ success: boolean; data: Class }>(`/classes/${classId}`),

  updateClass: (classId: number, data: UpdateClassRequest) =>
    apiClient.put<ApiResponse<Class>>(`/classes/${classId}`, data),

  deleteClass: (classId: number) =>
    apiClient.delete<ApiResponse>(`/classes/${classId}`),

  // Instructors
  assignInstructor: (classId: number, instructorId: number) =>
    apiClient.post<ApiResponse>(`/classes/${classId}/instructors`, { instructorId }),

  removeInstructor: (classId: number, instructorId: number) =>
    apiClient.delete<ApiResponse>(`/classes/${classId}/instructors/${instructorId}`),

  getClassInstructors: (classId: number) =>
    apiClient.get<{ success: boolean; data: User[] }>(`/classes/${classId}/instructors`),

  getClassStudents: (classId: number) =>
    apiClient.get<{ success: boolean; data: User[] }>(`/classes/${classId}/students`),

  getClassScores: (classId: number) =>
    apiClient.get<{ success: boolean; data: unknown[] }>(`/classes/${classId}/scores`),

  // Topics
  createTopic: (classId: number, data: CreateTopicRequest) =>
    apiClient.post<ApiResponse<Topic>>(`/classes/${classId}/topics`, data),

  getTopicsByClass: (classId: number) =>
    apiClient.get<{ success: boolean; data: Topic[] }>(`/classes/${classId}/topics`),

  updateTopic: (topicId: number, data: Partial<CreateTopicRequest>) =>
    apiClient.patch<ApiResponse<Topic>>(`/classes/topics/${topicId}`, data),

  deleteTopic: (topicId: number) =>
    apiClient.delete<ApiResponse>(`/classes/topics/${topicId}`),

  // Upload permission
  getUploadPermission: (classId: number) =>
    apiClient.get<{ success: boolean; data: UploadPermission }>(`/classes/${classId}/upload-permission`),

  setUploadPermission: (classId: number, data: { isUploadEnabled: boolean; uploadStartDate?: string; uploadEndDate?: string }) =>
    apiClient.post<ApiResponse>(`/classes/${classId}/upload-permission`, data),

  // Enroll keys
  createEnrollKey: (classId: number) =>
    apiClient.post<ApiResponse<EnrollKey>>(`/classes/${classId}/enroll-key`),

  getEnrollKeys: (classId: number) =>
    apiClient.get<{ success: boolean; data: EnrollKey[] }>(`/classes/${classId}/enroll-keys`),

  rotateEnrollKey: (classId: number) =>
    apiClient.post<ApiResponse<EnrollKey>>(`/classes/${classId}/enroll-key/rotate`),

  // Students
  leaveClass: (classId: number) =>
    apiClient.delete<ApiResponse>(`/classes/${classId}/leave`),

  getGradeDistributions: (classId: number) =>
    apiClient.get<{ success: boolean; data: unknown[] }>(`/classes/${classId}/group-grade-distributions`),

  // My teaching classes (Instructor)
  getMyTeachingClasses: () =>
    apiClient.get<{ success: boolean; data: Class[] }>('/me/teaching-classes'),
};

export default classApi;
