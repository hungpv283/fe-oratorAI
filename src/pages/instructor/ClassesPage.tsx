import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BookOpen, Users, Calendar, ArrowRight } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { ClassStatusBadge } from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import Spinner from '@/components/ui/Spinner';
import classApi from '@/services/api/classApi';
import type { Class } from '@/types/class.types';

const InstructorClassesPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['my-teaching-classes'],
    queryFn: () => classApi.getMyTeachingClasses(),
  });

  // getMyTeachingClasses → { data: Class[] } (direct array)
  const classes: Class[] = Array.isArray(data?.data?.data) ? (data.data.data as Class[]) : [];

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="My Classes"
        description="Classes you are currently teaching"
      />

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : classes.length === 0 ? (
        <EmptyState
          title="No classes assigned"
          description="Contact your administrator to be assigned to a class"
          icon={<BookOpen size={24} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <Link key={cls.classId} to={`/instructor/classes/${cls.classId}`}>
              <Card hover className="h-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
                    <BookOpen size={20} className="text-brand" />
                  </div>
                  <ClassStatusBadge status={cls.status} />
                </div>
                <h3 className="font-semibold text-dark mb-0.5 text-sm">
                  {cls.course?.courseName || `Class ${cls.classCode}`}
                </h3>
                <p className="text-xs text-muted mb-3">{cls.classCode}</p>
                <div className="flex items-center gap-3 text-xs text-muted flex-wrap">
                  {cls.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(cls.startDate).toLocaleDateString()}
                    </span>
                  )}
                  {cls.maxStudents && (
                    <span className="flex items-center gap-1">
                      <Users size={12} />
                      Max {cls.maxStudents}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-brand text-xs mt-4 font-medium">
                  Manage class <ArrowRight size={12} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default InstructorClassesPage;
