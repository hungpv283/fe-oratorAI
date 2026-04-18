import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Presentation,
  TrendingUp,
  Clock,
  Plus,
  ArrowRight,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { PresentationStatusBadge } from '@/components/shared/StatusBadge';
import Spinner from '@/components/ui/Spinner';
import enrollmentApi from '@/services/api/enrollmentApi';
import presentationApi from '@/services/api/presentationApi';
import { useAuthStore } from '@/store/authStore';
import type { Class } from '@/types/class.types';
import type { Presentation as PresentationType } from '@/types/presentation.types';

const StatCard: React.FC<{ label: string; value: string | number; icon: React.ReactNode; color: string }> = ({
  label, value, icon, color,
}) => (
  <Card>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-muted font-medium">{label}</p>
        <p className="text-3xl font-bold text-dark mt-1">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
    </div>
  </Card>
);

const StudentDashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  const { data: classesData, isLoading: classesLoading } = useQuery({
    queryKey: ['my-classes'],
    queryFn: () => enrollmentApi.getMyClasses(),
  });

  const { data: presentationsData, isLoading: presLoading } = useQuery({
    queryKey: ['my-presentations'],
    queryFn: () => presentationApi.getAllPresentations(),
  });

  const classes = (classesData?.data?.data || []) as Class[];
  const presentations = (presentationsData?.data?.data || []) as PresentationType[];

  const recentPresentations = presentations.slice(0, 5);
  const doneCount = presentations.filter((p) => p.status === 'done').length;
  const processingCount = presentations.filter((p) => p.status === 'processing').length;

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title={`Welcome back, ${user?.firstName || 'Student'} 👋`}
        description="Here's what's happening with your presentations"
        actions={
          <Link to="/student/presentations/new">
            <Button icon={<Plus size={16} />}>New Presentation</Button>
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Enrolled Classes"
          value={classesLoading ? '–' : classes.length}
          icon={<BookOpen size={22} className="text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          label="Total Presentations"
          value={presLoading ? '–' : presentations.length}
          icon={<Presentation size={22} className="text-purple-600" />}
          color="bg-purple-50"
        />
        <StatCard
          label="Completed Analysis"
          value={presLoading ? '–' : doneCount}
          icon={<TrendingUp size={22} className="text-green-600" />}
          color="bg-green-50"
        />
        <StatCard
          label="Processing"
          value={presLoading ? '–' : processingCount}
          icon={<Clock size={22} className="text-amber-600" />}
          color="bg-amber-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Presentations */}
        <div className="lg:col-span-2">
          <Card padding="none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-dark">Recent Presentations</h2>
              <Link to="/student/presentations" className="text-sm text-brand hover:underline flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            {presLoading ? (
              <div className="py-12 flex justify-center"><Spinner /></div>
            ) : recentPresentations.length === 0 ? (
              <div className="py-12 text-center text-muted text-sm">
                No presentations yet.{' '}
                <Link to="/student/presentations/new" className="text-brand hover:underline">Upload one</Link>
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {recentPresentations.map((p) => (
                  <li key={p.presentationId}>
                    <Link
                      to={`/student/presentations/${p.presentationId}`}
                      className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-dark truncate">{p.title}</p>
                        <p className="text-xs text-muted mt-0.5 truncate">
                          {p.topic?.topicName || `Topic #${p.topicId}`}
                        </p>
                      </div>
                      <div className="ml-4 shrink-0">
                        <PresentationStatusBadge status={p.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* My Classes */}
        <div>
          <Card padding="none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-dark">My Classes</h2>
              <Link to="/student/classes" className="text-sm text-brand hover:underline flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            {classesLoading ? (
              <div className="py-12 flex justify-center"><Spinner /></div>
            ) : classes.length === 0 ? (
              <div className="py-12 text-center text-muted text-sm">
                No classes yet. Join a class with an enroll key.
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {classes.slice(0, 6).map((cls: Class) => (
                  <li key={cls.classId}>
                    <Link
                      to={`/student/classes/${cls.classId}`}
                      className="flex items-center gap-3 px-6 py-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center shrink-0">
                        <BookOpen size={16} className="text-brand" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-dark truncate">
                          {cls.course?.courseName || `Class ${cls.classCode}`}
                        </p>
                        <p className="text-xs text-muted">{cls.classCode}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardPage;
