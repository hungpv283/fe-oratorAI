export interface LoginRequest {
  emailOrUsername: string;
  password: string;
  selectedRole?: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  studyMajor?: string;
}

export interface RegisterInstructorRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  departmentId?: number;
}

export interface AuthTokens {
  accessToken: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  user: AuthUser;
  tokens: AuthTokens;
}

export interface AuthUser {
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
  roles: string[];
  lastLoginAt?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
