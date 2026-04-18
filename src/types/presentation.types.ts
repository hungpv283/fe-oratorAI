import type { User } from './user.types';
import type { Topic } from './course.types';

export type PresentationStatus = 'draft' | 'submitted' | 'processing' | 'done' | 'failed';
export type PresentationVisibility = 'private' | 'course' | 'shared' | 'public';

export interface Presentation {
  presentationId: number;
  studentId: number;
  courseId: number;
  classId?: number;
  topicId: number;
  groupCode?: string;
  title: string;
  description?: string;
  status: PresentationStatus;
  submissionDate?: string;
  durationSeconds?: number;
  visibility: PresentationVisibility;
  versionNumber: number;
  instructorApproved: boolean;
  approvedBy?: number;
  approvedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  student?: User;
  topic?: Topic;
  slides?: Slide[];
  audioRecord?: AudioRecord;
  analysisResult?: AnalysisResult;
  submission?: AIReport;
}

export interface Slide {
  slideId: number;
  presentationId: number;
  fileUrl: string;
  fileFormat: string;
  uploadedAt?: string;
}

export interface AudioRecord {
  audioId: number;
  presentationId: number;
  fileUrl: string;
  fileFormat: string;
  durationSeconds?: number;
  uploadedAt?: string;
}

export interface AnalysisResult {
  resultId: number;
  presentationId: number;
  overallScore?: number;
  summary?: string;
  createdAt?: string;
}

export interface ProcessingStatus {
  presentationId: number;
  status: PresentationStatus;
  progress?: number;
  steps?: ProcessingStep[];
}

export interface ProcessingStep {
  name: string;
  status: 'pending' | 'processing' | 'done' | 'failed';
  completedAt?: string;
}

export interface AIReport {
  reportId: number;
  presentationId: number;
  classId?: number;
  status: 'pending' | 'pending_review' | 'confirmed' | 'rejected' | 'edited';
  reportStatus?: string; // alias used in some BE responses
  overallScore?: number;
  feedback?: string;
  feedbackOfInstructor?: string;
  gradeForInstructor?: number | null;
  criteriaScores?: CriteriaScore[];
  criterionFeedbacks?: unknown[];
  generatedAt?: string;
  createdAt?: string;
  confirmedAt?: string;
  presentation?: Presentation;
  student?: User;
  submission?: { title: string; [key: string]: unknown };
}

export interface CriteriaScore {
  criteriaId: number;
  criteriaName: string;
  score: number;
  maxScore: number;
  weight?: number;
  comment?: string;
  suggestions?: string[];
  feedback?: string;
}

export interface CreatePresentationRequest {
  topicId: number;
  classId?: number;
  courseId: number;
  title: string;
  description?: string;
  groupCode?: string;
}

export interface UpdatePresentationRequest {
  title?: string;
  description?: string;
  visibility?: PresentationVisibility;
}

export interface RubricTemplate {
  templateId: number;
  templateName: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  criteria?: RubricCriteria[];
}

export interface RubricCriteria {
  criteriaId: number;
  templateId?: number;
  criteriaName: string;
  description?: string;
  maxScore: number;
  weight?: number;
  sequenceNumber?: number;
}
