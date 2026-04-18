import apiClient from './client';
import type { RubricTemplate, RubricCriteria } from '@/types/presentation.types';
import type { ApiResponse } from '@/types/api.types';

const rubricApi = {
  createTemplate: (data: { templateName: string; description?: string; criteria?: RubricCriteria[] }) =>
    apiClient.post<ApiResponse<RubricTemplate>>('/rubric-templates', data),

  getAllTemplates: () =>
    apiClient.get<{ success: boolean; data: RubricTemplate[] }>('/rubric-templates'),

  getAllTemplatesAdmin: (params?: { page?: number; limit?: number }) =>
    apiClient.get<{ success: boolean; data: RubricTemplate[] }>('/rubric-templates/all', { params }),

  getTemplateById: (templateId: number) =>
    apiClient.get<{ success: boolean; data: RubricTemplate }>(`/rubric-templates/${templateId}`),

  updateTemplate: (templateId: number, data: Partial<RubricTemplate>) =>
    apiClient.put<ApiResponse<RubricTemplate>>(`/rubric-templates/${templateId}`, data),

  updateCriteria: (templateId: number, criteria: RubricCriteria[]) =>
    apiClient.put<ApiResponse>(`/rubric-templates/${templateId}/criteria`, { criteria }),

  deleteTemplate: (templateId: number) =>
    apiClient.delete<ApiResponse>(`/rubric-templates/${templateId}`),
};

export default rubricApi;
