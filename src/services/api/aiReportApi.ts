import apiClient from './client';
import type { AIReport } from '@/types/presentation.types';
import type { ApiResponse } from '@/types/api.types';

const aiReportApi = {
  generateReport: (data: { presentationId: number; classId: number }) =>
    apiClient.post<ApiResponse<AIReport>>('/ai-reports/generate', data),

  getAllReports: (params?: { page?: number; limit?: number; classId?: number; status?: string }) =>
    apiClient.get<{ success: boolean; data: AIReport[] }>('/ai-reports', { params }),

  getReportById: (reportId: number) =>
    apiClient.get<{ success: boolean; data: AIReport }>(`/ai-reports/${reportId}`),

  // GET /ai-reports/presentation/:presentationId
  getReportByPresentation: (presentationId: number) =>
    apiClient.get<{ success: boolean; data: AIReport }>(`/ai-reports/presentation/${presentationId}`),

  // GET /ai-reports/classes/:classId — all reports for a class
  getReportsByClass: (classId: number, params?: { page?: number; limit?: number; status?: string }) =>
    apiClient.get<{ success: boolean; data: AIReport[]; pagination?: unknown }>(
      `/ai-reports/classes/${classId}`,
      { params }
    ),

  // PUT /ai-reports/:reportId/confirm — BE requires feedbackOfInstructor + gradeForInstructor (0-10)
  confirmReport: (reportId: number, payload: { feedbackOfInstructor: string; gradeForInstructor: number }) =>
    apiClient.put<ApiResponse>(`/ai-reports/${reportId}/confirm`, payload),

  editReport: (reportId: number, data: { feedback?: string; overallScore?: number; criteriaScores?: unknown[] }) =>
    apiClient.put<ApiResponse<AIReport>>(`/ai-reports/${reportId}/edit`, data),

  rejectReport: (reportId: number) =>
    apiClient.put<ApiResponse>(`/ai-reports/${reportId}/reject`),

  updateReportStatus: (reportId: number, reportStatus: string) =>
    apiClient.patch<ApiResponse>(`/ai-reports/${reportId}/status`, { reportStatus }),

  deleteReport: (reportId: number) =>
    apiClient.delete<ApiResponse>(`/ai-reports/${reportId}`),

  distributeGrade: (reportId: number, distribution: unknown[]) =>
    apiClient.post<ApiResponse>(`/ai-reports/${reportId}/distribute-grade`, { distribution }),

  getGradeDistribution: (reportId: number) =>
    apiClient.get<{ success: boolean; data: unknown }>(`/ai-reports/${reportId}/grade-distribution`),
};

export default aiReportApi;
