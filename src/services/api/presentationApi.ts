import apiClient from './client';
import type { Presentation, CreatePresentationRequest, UpdatePresentationRequest, ProcessingStatus, AIReport } from '@/types/presentation.types';
import type { ApiResponse } from '@/types/api.types';

const presentationApi = {
  createPresentation: (data: CreatePresentationRequest) =>
    apiClient.post<ApiResponse<Presentation>>('/presentations', data),

  getAllPresentations: (params?: { page?: number; limit?: number }) =>
    apiClient.get<{ success: boolean; data: Presentation[] }>('/presentations', { params }),

  getPresentationById: (presentationId: number) =>
    apiClient.get<{ success: boolean; data: Presentation }>(`/presentations/${presentationId}`),

  updatePresentation: (presentationId: number, data: UpdatePresentationRequest) =>
    apiClient.put<ApiResponse<Presentation>>(`/presentations/${presentationId}`, data),

  deletePresentation: (presentationId: number) =>
    apiClient.delete<ApiResponse>(`/presentations/${presentationId}`),

  uploadSlide: (presentationId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<ApiResponse>(`/presentations/${presentationId}/slides`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  uploadMedia: (presentationId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<ApiResponse>(`/presentations/${presentationId}/media`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  submitPresentation: (presentationId: number) =>
    apiClient.post<ApiResponse>(`/presentations/${presentationId}/submit`),

  resubmitPresentation: (presentationId: number) =>
    apiClient.post<ApiResponse>(`/presentations/${presentationId}/resubmit`),

  getProcessingStatus: (presentationId: number) =>
    apiClient.get<{ success: boolean; data: ProcessingStatus }>(`/presentations/${presentationId}/status`),

  getAnalysisResults: (presentationId: number) =>
    apiClient.get<{ success: boolean; data: unknown }>(`/presentations/${presentationId}/results`),

  getAnalysisProgress: (presentationId: number) =>
    apiClient.get<{ success: boolean; data: unknown }>(`/presentations/${presentationId}/progress`),

  getPresentationsByCourse: (courseId: number) =>
    apiClient.get<{ success: boolean; data: Presentation[] }>(`/presentations/course/${courseId}`),

  getAIFeedback: (presentationId: number) =>
    apiClient.get<{ success: boolean; data: unknown }>(`/presentations/${presentationId}/feedback`),
};

export default presentationApi;
