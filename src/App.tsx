import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { FullPageSpinner } from '@/components/ui/Spinner';
import AppLayout from '@/components/layout/AppLayout';

// Auth pages
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';

// Student pages
import StudentDashboardPage from '@/pages/student/DashboardPage';
import StudentClassesPage from '@/pages/student/ClassesPage';
import StudentClassDetailPage from '@/pages/student/ClassDetailPage';
import StudentPresentationsPage from '@/pages/student/PresentationsPage';
import PresentationDetailPage from '@/pages/student/PresentationDetailPage';
import UploadPresentationPage from '@/pages/student/UploadPresentationPage';
import AnalysisResultPage from '@/pages/student/AnalysisResultPage';
import StudentTopicsPage from '@/pages/student/TopicsPage';
import StudentGroupPage from '@/pages/student/GroupPage';
import SettingsPage from '@/pages/student/SettingsPage';

// Instructor pages
import InstructorDashboardPage from '@/pages/instructor/DashboardPage';
import InstructorClassesPage from '@/pages/instructor/ClassesPage';
import InstructorClassDetailPage from '@/pages/instructor/ClassDetailPage';
import InstructorPresentationsPage from '@/pages/instructor/PresentationsPage';
import PendingApprovalsPage from '@/pages/instructor/PendingApprovalsPage';
import InstructorPresentationDetailPage from '@/pages/instructor/PresentationDetailPage';
import InstructorTopicDetailPage from '@/pages/instructor/TopicDetailPage';
import InstructorClassStudentsPage from '@/pages/instructor/ClassStudentsPage';

// Admin pages
import AdminDashboardPage from '@/pages/admin/DashboardPage';
import AdminUsersPage from '@/pages/admin/UsersPage';
import AdminCoursesPage from '@/pages/admin/CoursesPage';
import AdminClassesPage from '@/pages/admin/ClassesPage';
import AdminDepartmentsPage from '@/pages/admin/DepartmentsPage';
import AdminRubricTemplatesPage from '@/pages/admin/RubricTemplatesPage';

// ─── Query Client ─────────────────────────────────────────────────────────────

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30 * 1000, // 30 seconds
      refetchOnWindowFocus: false,
    },
  },
});

// ─── Protected Route ──────────────────────────────────────────────────────────

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { isAuthenticated, isLoading, primaryRole } = useAuthStore();
  const location = useLocation();

  if (isLoading) return <FullPageSpinner />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole) {
    const role = primaryRole();
    if (!role || role.toLowerCase() !== requiredRole.toLowerCase()) {
      // Redirect to correct dashboard
      const redirectMap: Record<string, string> = {
        admin: '/admin',
        instructor: '/instructor',
        student: '/student',
      };
      const target = redirectMap[role?.toLowerCase() || 'student'] || '/student';
      return <Navigate to={target} replace />;
    }
  }

  return <>{children}</>;
};

// ─── Root Redirect ────────────────────────────────────────────────────────────

const RootRedirect: React.FC = () => {
  const { isAuthenticated, primaryRole } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const role = primaryRole()?.toLowerCase();
  if (role === 'admin') return <Navigate to="/admin" replace />;
  if (role === 'instructor') return <Navigate to="/instructor" replace />;
  return <Navigate to="/student" replace />;
};

// ─── App ──────────────────────────────────────────────────────────────────────

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '12px',
              background: '#0a0b0d',
              color: '#fff',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />

        <Routes>
          {/* Root */}
          <Route path="/" element={<RootRedirect />} />

          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Student area */}
          <Route
            path="/student"
            element={
              <ProtectedRoute requiredRole="student">
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboardPage />} />
            <Route path="classes" element={<StudentClassesPage />} />
            <Route path="classes/:classId" element={<StudentClassDetailPage />} />
            <Route path="presentations" element={<StudentPresentationsPage />} />
            <Route path="presentations/new" element={<UploadPresentationPage />} />
            <Route path="presentations/:presentationId" element={<PresentationDetailPage />} />
            <Route path="presentations/:presentationId/results" element={<AnalysisResultPage />} />
            <Route path="topics" element={<StudentTopicsPage />} />
            <Route path="groups" element={<StudentGroupPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Instructor area */}
          <Route
            path="/instructor"
            element={
              <ProtectedRoute requiredRole="instructor">
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<InstructorDashboardPage />} />
            <Route path="classes" element={<InstructorClassesPage />} />
            <Route path="classes/:classId" element={<InstructorClassDetailPage />} />
            <Route path="classes/:classId/students" element={<InstructorClassStudentsPage />} />
            <Route path="classes/:classId/topics/:topicId" element={<InstructorTopicDetailPage />} />
            <Route path="presentations" element={<InstructorPresentationsPage />} />
            <Route path="presentations/:presentationId" element={<InstructorPresentationDetailPage />} />
            <Route path="pending" element={<PendingApprovalsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Admin area */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="courses" element={<AdminCoursesPage />} />
            <Route path="classes" element={<AdminClassesPage />} />
            <Route path="departments" element={<AdminDepartmentsPage />} />
            <Route path="rubric-templates" element={<AdminRubricTemplatesPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
