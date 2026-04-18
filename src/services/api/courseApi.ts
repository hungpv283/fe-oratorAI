import apiClient from './client';
import type { Course, CreateCourseRequest, UpdateCourseRequest, Topic, CreateTopicRequest } from '@/types/course.types';
import type { ApiResponse } from '@/types/api.types';
import type { User } from '@/types/user.types';

const courseApi = {
  createCourse: (data: CreateCourseRequest) =>
    apiClient.post<ApiResponse<Course>>('/courses', data),

  getAllCourses: (params?: { page?: number; limit?: number; search?: string }) =>
    apiClient.get<{ success: boolean; data: Course[] }>('/courses', { params }),

  getMyCourses: () =>
    apiClient.get<{ success: boolean; data: Course[] }>('/courses/my-courses'),

  getCourseById: (courseId: number) =>
    apiClient.get<{ success: boolean; data: Course }>(`/courses/${courseId}`),

  updateCourse: (courseId: number, data: UpdateCourseRequest) =>
    apiClient.patch<ApiResponse<Course>>(`/courses/${courseId}`, data),

  deleteCourse: (courseId: number) =>
    apiClient.delete<ApiResponse>(`/courses/${courseId}`),

  // Class management under a course
  createClass: (courseId: number, data: { classCode: string; startDate?: string; endDate?: string; maxStudents?: number; maxGroupMembers?: number; status?: string }) =>
    apiClient.post<ApiResponse>(`/courses/${courseId}/classes`, data),

  getClassesByCourse: (courseId: number) =>
    apiClient.get<{ success: boolean; data: unknown[] }>(`/courses/${courseId}/classes`),

  // Topics
  createTopic: (courseId: number, data: CreateTopicRequest) =>
    apiClient.post<ApiResponse<Topic>>(`/courses/${courseId}/topics`, data),

  getTopicsByCourse: (courseId: number) =>
    apiClient.get<{ success: boolean; data: Topic[] }>(`/courses/${courseId}/topics`),

  // Instructors
  addCourseInstructor: (courseId: number, instructorId: number) =>
    apiClient.post<ApiResponse>(`/courses/${courseId}/instructors`, { instructorId }),

  removeCourseInstructor: (courseId: number, instructorId: number) =>
    apiClient.delete<ApiResponse>(`/courses/${courseId}/instructors/${instructorId}`),

  getCourseInstructors: (courseId: number) =>
    apiClient.get<{ success: boolean; data: User[] }>(`/courses/${courseId}/instructors`),

  getAvailableInstructors: (courseId: number) =>
    apiClient.get<{ success: boolean; data: User[] }>(`/courses/${courseId}/available-instructors`),
};

export default courseApi;
