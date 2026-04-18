import apiClient from './client';

// ─── Types matching exact backend response ────────────────────────────────────

export interface DashboardStats {
  users: { total: number; students: number; instructors: number; newThisWeek: number };
  presentations: { total: number; thisWeek: number; today: number };
  reports: { total: number; confirmed: number; pending: number };
  courses: { total: number; classes: number; active: number; enrollments: number };
  groups: { total: number; finalized: number };
  jobs: { pending: number; processing: number };
  avgScore: number;
}

export interface ChartDataPoint {
  date?: string;
  label: string;
  presentations?: number;
  reports?: number;
}

export interface PieSlice {
  label: string;
  key: string;
  count: number;
}

export interface ScoreRange {
  range: string;
  key: string;
  count: number;
}

export interface DashboardCharts {
  presentationsPerDay: ChartDataPoint[];
  reportsPerDay: ChartDataPoint[];
  reportStatus: PieSlice[];
  usersByRole: PieSlice[];
  presentationsByStatus: PieSlice[];
  scoreDistribution: ScoreRange[];
  jobQueue: PieSlice[];
}

export interface TopClass {
  classId: number;
  classCode: string;
  courseName: string;
  enrollmentCount: number;
}

export interface TopInstructor {
  userId: number;
  name: string;
  initials: string;
  classCount: number;
}

export interface RecentUser {
  userId: number;
  name: string;
  initials: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface RecentPresentation {
  presentationId: number;
  title: string;
  studentName: string;
  score: string;
  reportStatus: string;
  createdAt: string;
}

export interface AdminDashboardData {
  stats: DashboardStats;
  charts: DashboardCharts;
  topClasses: TopClass[];
  topInstructors: TopInstructor[];
  recentUsers: RecentUser[];
  recentPresentations: RecentPresentation[];
}

const adminApi = {
  getDashboard: () =>
    apiClient.get<{ success: boolean; data: AdminDashboardData }>('/admin/dashboard'),
};

export default adminApi;
