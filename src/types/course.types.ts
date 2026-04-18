import type { User } from './user.types';

export interface Course {
  courseId: number;
  courseCode: string;
  courseName: string;
  majorCode?: string;
  departmentId?: number;
  description?: string;
  semester?: string;
  academicYear?: number;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  createdAt?: string;
  department?: { departmentId: number; departmentName: string };
  instructors?: User[];
  _count?: { classes: number };
}

export interface CreateCourseRequest {
  courseCode: string;
  courseName: string;
  majorCode?: string;
  departmentId?: number;
  description?: string;
  semester?: string;
  academicYear?: number;
  startDate?: string;
  endDate?: string;
}

export interface UpdateCourseRequest extends Partial<CreateCourseRequest> {
  isActive?: boolean;
}

export interface Topic {
  topicId: number;
  classId?: number;
  courseId?: number;
  topicName: string;
  description?: string;
  sequenceNumber: number;
  dueDate?: string;
  maxDurationMinutes?: number;
  requirements?: string;
  createdAt?: string;
}

export interface CreateTopicRequest {
  topicName: string;
  description?: string;
  sequenceNumber?: number;
  dueDate?: string;
  maxDurationMinutes?: number;
  requirements?: string;
}
