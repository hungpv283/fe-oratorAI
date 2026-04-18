export interface User {
  userId: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatar?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  studyMajor?: string;
  departmentId?: number;
  isCensored: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  roles?: string[];
  department?: {
    departmentId: number;
    departmentName: string;
  };
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  studyMajor?: string;
  dob?: string;
}

export interface Department {
  departmentId: number;
  departmentName: string;
  departmentCode?: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
}
