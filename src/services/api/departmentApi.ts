import apiClient from './client';
import type { Department } from '@/types/user.types';
import type { ApiResponse } from '@/types/api.types';

const departmentApi = {
  createDepartment: (data: { departmentName: string; departmentCode?: string; description?: string }) =>
    apiClient.post<ApiResponse<Department>>('/departments', data),

  getAllDepartments: () =>
    apiClient.get<{ success: boolean; data: Department[] }>('/departments'),

  getDepartmentById: (id: number) =>
    apiClient.get<{ success: boolean; data: Department }>(`/departments/${id}`),

  updateDepartment: (id: number, data: Partial<Department>) =>
    apiClient.put<ApiResponse<Department>>(`/departments/${id}`, data),

  deleteDepartment: (id: number) =>
    apiClient.delete<ApiResponse>(`/departments/${id}`),

  toggleDepartmentStatus: (id: number) =>
    apiClient.patch<ApiResponse<Department>>(`/departments/${id}/toggle-status`),
};

export default departmentApi;
