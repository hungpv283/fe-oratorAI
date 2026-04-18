import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '@/types/auth.types';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setAuth: (user: AuthUser, accessToken: string) => void;
  setUser: (user: AuthUser) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
  hasRole: (role: string) => boolean;
  primaryRole: () => string | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true, // true until rehydration completes

      setAuth: (user, accessToken) => {
        localStorage.setItem('accessToken', accessToken);
        // Normalize roles: backend may return [{roleId, roleName}] or string[]
        const normalizedUser = {
          ...user,
          roles: (user.roles || []).map((r: unknown) =>
            typeof r === 'string' ? r : (r as { roleName: string }).roleName
          ),
        };
        set({ user: normalizedUser, accessToken, isAuthenticated: true, isLoading: false });
      },

      setUser: (user) => set({ user }),

      clearAuth: () => {
        localStorage.removeItem('accessToken');
        set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
      },

      setLoading: (isLoading) => set({ isLoading }),

      hasRole: (role: string) => {
        const { user } = get();
        if (!user?.roles) return false;
        return user.roles.some((r) => r.toLowerCase() === role.toLowerCase());
      },

      primaryRole: () => {
        const { user } = get();
        if (!user?.roles || user.roles.length === 0) return null;
        // Priority: Admin > Instructor > Student
        const normalized = user.roles.map((r) => r.toLowerCase());
        if (normalized.includes('admin')) return 'Admin';
        if (normalized.includes('instructor')) return 'Instructor';
        if (normalized.includes('student')) return 'Student';
        return user.roles[0];
      },
    }),
    {
      name: 'orator-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
      // ✅ Called when rehydration from localStorage completes
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false;
        }
      },
    }
  )
);
