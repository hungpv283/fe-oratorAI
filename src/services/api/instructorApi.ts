import apiClient from './client';
import type { Presentation } from '@/types/presentation.types';

// ─── Response types matching exact BE ────────────────────────────────────────

export interface PendingApprovalsResponse {
  presentations: Presentation[];
  total: number;
  limit: number;
  offset: number;
}

export interface ApprovedPresentationsResponse {
  presentations: Presentation[];
  total: number;
}

const instructorApi = {
  // GET /instructor/presentations/pending
  // Response: { success, data: { presentations: [], total, limit, offset } }
  getPendingApprovals: (params?: { classId?: number; courseId?: number; limit?: number; offset?: number }) =>
    apiClient.get<{ success: boolean; data: PendingApprovalsResponse }>(
      '/instructor/presentations/pending',
      { params }
    ),

  // GET /instructor/presentations/approved
  // Response: { success, data: { presentations: [], total } }
  getApprovedPresentations: (params?: { classId?: number; courseId?: number }) =>
    apiClient.get<{ success: boolean; data: ApprovedPresentationsResponse }>(
      '/instructor/presentations/approved',
      { params }
    ),

  // GET /instructor/presentations/:id/approval-status
  // Response: { success, data: { presentationId, instructorApproved, approvedBy, approvedAt } }
  getApprovalStatus: (presentationId: number) =>
    apiClient.get<{ success: boolean; data: { presentationId: number; instructorApproved: boolean; approvedBy: unknown; approvedAt: string | null } }>(
      `/instructor/presentations/${presentationId}/approval-status`
    ),

  // POST /instructor/presentations/:id/approve
  approveSubmission: (presentationId: number, note?: string) =>
    apiClient.post<{ success: boolean; message: string; data: unknown }>(
      `/instructor/presentations/${presentationId}/approve`,
      { note }
    ),

  // POST /instructor/presentations/:id/unapprove
  unapproveSubmission: (presentationId: number) =>
    apiClient.post<{ success: boolean; message: string; data: unknown }>(
      `/instructor/presentations/${presentationId}/unapprove`,
      {}
    ),
};

export default instructorApi;
