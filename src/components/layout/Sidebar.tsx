import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  BookOpen,
  Presentation,
  Users,
  Settings,
  ChevronLeft,
  Mic,
  GraduationCap,
  Building2,
  FileText,
  Star,
  ClipboardList,
  BarChart3,
  LogOut,
} from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/authStore';
import authApi from '@/services/api/authApi';
import toast from 'react-hot-toast';

interface SidebarLink {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const studentLinks: SidebarLink[] = [
  { to: '/student', label: 'Dashboard', icon: <LayoutDashboard size={18} />, end: true },
  { to: '/student/classes', label: 'My Classes', icon: <BookOpen size={18} /> },
  { to: '/student/presentations', label: 'Presentations', icon: <Presentation size={18} /> },
  { to: '/student/topics', label: 'Topics', icon: <ClipboardList size={18} /> },
  { to: '/student/groups', label: 'Groups', icon: <Users size={18} /> },
  { to: '/student/settings', label: 'Settings', icon: <Settings size={18} /> },
];

const instructorLinks: SidebarLink[] = [
  { to: '/instructor', label: 'Dashboard', icon: <LayoutDashboard size={18} />, end: true },
  { to: '/instructor/classes', label: 'My Classes', icon: <BookOpen size={18} /> },
  { to: '/instructor/presentations', label: 'Presentations', icon: <Presentation size={18} /> },
  { to: '/instructor/pending', label: 'Pending Approvals', icon: <ClipboardList size={18} /> },
  { to: '/instructor/rubrics', label: 'Rubrics', icon: <Star size={18} /> },
  { to: '/instructor/settings', label: 'Settings', icon: <Settings size={18} /> },
];

const adminLinks: SidebarLink[] = [
  { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} />, end: true },
  { to: '/admin/users', label: 'Users', icon: <Users size={18} /> },
  { to: '/admin/courses', label: 'Courses', icon: <GraduationCap size={18} /> },
  { to: '/admin/classes', label: 'Classes', icon: <BookOpen size={18} /> },
  { to: '/admin/departments', label: 'Departments', icon: <Building2 size={18} /> },
  { to: '/admin/rubric-templates', label: 'Rubric Templates', icon: <FileText size={18} /> },
  { to: '/admin/settings', label: 'System Settings', icon: <Settings size={18} /> },
];

const roleLinksMap: Record<string, SidebarLink[]> = {
  Student: studentLinks,
  Instructor: instructorLinks,
  Admin: adminLinks,
};

const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const { user, clearAuth, primaryRole } = useAuthStore();
  const navigate = useNavigate();
  const role = primaryRole();
  const links = role ? (roleLinksMap[role] || []) : [];

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (_) {}
    clearAuth();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  return (
    <aside
      className={clsx(
        'flex flex-col h-screen bg-white border-r border-gray-100 transition-all duration-200',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className={clsx('flex items-center h-16 px-4 border-b border-gray-100 shrink-0', collapsed ? 'justify-center' : 'justify-between')}>
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
              <Mic size={16} className="text-white" />
            </div>
            <span className="text-base font-bold text-dark tracking-tight">OratorAI</span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
            <Mic size={16} className="text-white" />
          </div>
        )}
        <button
          onClick={onToggle}
          className={clsx(
            'p-1 rounded-lg text-muted hover:text-dark hover:bg-gray-100 transition-colors',
            collapsed && 'hidden'
          )}
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto py-3 scrollbar-thin">
        <ul className="space-y-0.5 px-2">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-100',
                    isActive
                      ? 'bg-brand-50 text-brand'
                      : 'text-muted hover:bg-gray-100 hover:text-dark',
                    collapsed && 'justify-center px-2'
                  )
                }
                title={collapsed ? link.label : undefined}
              >
                <span className="shrink-0">{link.icon}</span>
                {!collapsed && <span>{link.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User + Logout */}
      <div className={clsx('p-2 border-t border-gray-100 shrink-0')}>
        {!collapsed && (
          <div className="px-3 py-2 mb-1">
            <div className="flex items-center gap-2.5">
              <Avatar src={user?.avatar} name={user?.fullName} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-dark truncate">{user?.fullName}</p>
                <p className="text-xs text-muted truncate">{role}</p>
              </div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={clsx(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted hover:bg-gray-100 hover:text-dark transition-colors',
            collapsed && 'justify-center px-2'
          )}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
