import React from 'react';
import Badge from '@/components/ui/Badge';
import type { PresentationStatus } from '@/types/presentation.types';
import type { ClassStatus } from '@/types/class.types';

// ─── Presentation status badge ───────────────────────────────────────────────

type PresentationStatusBadgeProps = { status: PresentationStatus };

const presentationConfig: Record<PresentationStatus, { label: string; variant: 'default' | 'info' | 'warning' | 'success' | 'danger' }> = {
  draft: { label: 'Draft', variant: 'default' },
  submitted: { label: 'Submitted', variant: 'info' },
  processing: { label: 'Processing', variant: 'warning' },
  done: { label: 'Done', variant: 'success' },
  failed: { label: 'Failed', variant: 'danger' },
};

export const PresentationStatusBadge: React.FC<PresentationStatusBadgeProps> = ({ status }) => {
  const config = presentationConfig[status] || presentationConfig.draft;
  return <Badge variant={config.variant} dot>{config.label}</Badge>;
};

// ─── Class status badge ───────────────────────────────────────────────────────

type ClassStatusBadgeProps = { status: ClassStatus };

const classConfig: Record<ClassStatus, { label: string; variant: 'success' | 'warning' | 'default' }> = {
  active: { label: 'Active', variant: 'success' },
  closed: { label: 'Closed', variant: 'warning' },
  archived: { label: 'Archived', variant: 'default' },
};

export const ClassStatusBadge: React.FC<ClassStatusBadgeProps> = ({ status }) => {
  const config = classConfig[status] || classConfig.active;
  return <Badge variant={config.variant} dot>{config.label}</Badge>;
};

// ─── AI Report status badge ───────────────────────────────────────────────────

type AIReportStatus = 'pending' | 'confirmed' | 'rejected' | 'edited';
type AIReportStatusBadgeProps = { status: AIReportStatus };

const reportConfig: Record<AIReportStatus, { label: string; variant: 'warning' | 'success' | 'danger' | 'info' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
  edited: { label: 'Edited', variant: 'info' },
};

export const AIReportStatusBadge: React.FC<AIReportStatusBadgeProps> = ({ status }) => {
  const config = reportConfig[status] || reportConfig.pending;
  return <Badge variant={config.variant} dot>{config.label}</Badge>;
};

// ─── User active badge ────────────────────────────────────────────────────────

export const UserStatusBadge: React.FC<{ isActive: boolean }> = ({ isActive }) => (
  <Badge variant={isActive ? 'success' : 'danger'} dot>
    {isActive ? 'Active' : 'Inactive'}
  </Badge>
);

// ─── Approval badge ───────────────────────────────────────────────────────────

export const ApprovalBadge: React.FC<{ approved: boolean }> = ({ approved }) => (
  <Badge variant={approved ? 'success' : 'warning'} dot>
    {approved ? 'Approved' : 'Pending Approval'}
  </Badge>
);
