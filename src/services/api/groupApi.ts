import apiClient from './client';
import type { Group } from '@/types/class.types';
import type { ApiResponse } from '@/types/api.types';

const groupApi = {
  getGroupsByClass: (classId: number) =>
    apiClient.get<{ success: boolean; data: Group[] }>(`/groups/classes/${classId}`),

  getMyGroupInClass: (classId: number) =>
    apiClient.get<{ success: boolean; data: Group }>(`/groups/classes/${classId}/my-group`),

  getMyGroups: () =>
    apiClient.get<{ success: boolean; data: Group[] }>('/groups/my'),

  createGroup: (data: { classId: number; groupName: string; maxMembers?: number }) =>
    apiClient.post<ApiResponse<Group>>('/groups', data),

  getGroupById: (groupId: number) =>
    apiClient.get<{ success: boolean; data: Group }>(`/groups/${groupId}`),

  joinGroup: (groupId: number) =>
    apiClient.post<ApiResponse>(`/groups/${groupId}/join`),

  leaveGroup: (groupId: number) =>
    apiClient.post<ApiResponse>(`/groups/${groupId}/leave`),

  updateGroup: (groupId: number, data: { groupName?: string; maxMembers?: number }) =>
    apiClient.put<ApiResponse<Group>>(`/groups/${groupId}`, data),

  deleteGroup: (groupId: number) =>
    apiClient.delete<ApiResponse>(`/groups/${groupId}`),

  removeMember: (groupId: number, studentId: number) =>
    apiClient.post<ApiResponse>(`/groups/${groupId}/members/${studentId}/remove`),

  promoteMember: (groupId: number, studentId: number) =>
    apiClient.post<ApiResponse>(`/groups/${groupId}/members/${studentId}/promote`),

  selectTopic: (groupId: number, topicId: number) =>
    apiClient.post<ApiResponse>(`/groups/${groupId}/topic`, { topicId }),

  getGroupTopic: (groupId: number) =>
    apiClient.get<{ success: boolean; data: unknown }>(`/groups/${groupId}/topic`),

  removeGroupTopic: (groupId: number) =>
    apiClient.delete<ApiResponse>(`/groups/${groupId}/topic`),

  getGradeDistributions: (groupId: number) =>
    apiClient.get<{ success: boolean; data: unknown[] }>(`/groups/${groupId}/grade-distributions`),
};

export default groupApi;
