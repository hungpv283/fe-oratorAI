import type { User } from './user.types';
import type { Topic } from './course.types';

export type ClassStatus = 'active' | 'closed' | 'archived';

export interface Class {
  classId: number;
  courseId: number;
  classCode: string;
  status: ClassStatus;
  startDate?: string;
  endDate?: string;
  maxStudents?: number;
  maxGroupMembers?: number;
  isUploadEnabled: boolean;
  uploadStartDate?: string;
  uploadEndDate?: string;
  createdBy: number;
  createdAt?: string;
  course?: {
    courseId: number;
    courseCode: string;
    courseName: string;
  };
  instructors?: User[];
  topics?: Topic[];
  _count?: {
    enrollments: number;
    presentations: number;
  };
}

export interface CreateClassRequest {
  classCode: string;
  startDate?: string;
  endDate?: string;
  maxStudents?: number;
  maxGroupMembers?: number;
  status?: ClassStatus;
}

export interface UpdateClassRequest extends Partial<CreateClassRequest> {}

export interface EnrollKey {
  keyId: number;
  classId: number;
  keyValue: string;
  isActive: boolean;
  expiresAt?: string;
  createdAt?: string;
}

export interface Group {
  groupId: number;
  classId: number;
  groupName: string;
  groupCode: string;
  leaderId: number;
  maxMembers?: number;
  selectedTopicId?: number;
  createdAt?: string;
  members?: GroupMember[];
  leader?: User;
  topic?: Topic;
}

export interface GroupMember {
  studentId: number;
  groupId: number;
  isLeader: boolean;
  joinedAt?: string;
  student?: User;
}

export interface ClassScore {
  studentId: number;
  student?: User;
  presentations?: { score: number; topicName: string }[];
  totalScore?: number;
}

export interface UploadPermission {
  classId: number;
  isUploadEnabled: boolean;
  uploadStartDate?: string;
  uploadEndDate?: string;
}
