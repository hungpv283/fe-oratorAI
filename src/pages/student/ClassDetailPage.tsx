import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, BookOpen, Users, Upload } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { ClassStatusBadge } from '@/components/shared/StatusBadge';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/shared/EmptyState';
import classApi from '@/services/api/classApi';
import type { Class } from '@/types/class.types';
import type { Topic } from '@/types/course.types';

const StudentClassDetailPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const id = Number(classId);

  const { data, isLoading } = useQuery({
    queryKey: ['class', id],
    queryFn: () => classApi.getClassById(id),
  });

  const { data: topicsData, isLoading: topicsLoading } = useQuery({
    queryKey: ['class-topics', id],
    queryFn: () => classApi.getTopicsByClass(id),
  });

  const cls = data?.data?.data as Class | undefined;
  const topics = (topicsData?.data?.data || []) as Topic[];

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!cls) return <div className="text-center py-20 text-muted">Class not found.</div>;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center gap-3">
        <Link to="/student/classes" className="p-2 rounded-lg hover:bg-gray-100 text-muted">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-dark">
              {cls.course?.courseName || cls.classCode}
            </h1>
            <ClassStatusBadge status={cls.status} />
          </div>
          <p className="text-muted text-sm mt-0.5">{cls.classCode}</p>
        </div>
        <Link to="/student/presentations/new">
          <Button icon={<Upload size={16} />} size="sm">Upload Presentation</Button>
        </Link>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cls.startDate && (
          <div className="flex items-center gap-3 p-4 bg-surface rounded-xl">
            <Calendar size={18} className="text-brand shrink-0" />
            <div>
              <p className="text-xs text-muted">Start Date</p>
              <p className="text-sm font-semibold text-dark">{new Date(cls.startDate).toLocaleDateString()}</p>
            </div>
          </div>
        )}
        {cls.endDate && (
          <div className="flex items-center gap-3 p-4 bg-surface rounded-xl">
            <Clock size={18} className="text-brand shrink-0" />
            <div>
              <p className="text-xs text-muted">End Date</p>
              <p className="text-sm font-semibold text-dark">{new Date(cls.endDate).toLocaleDateString()}</p>
            </div>
          </div>
        )}
        {cls.maxStudents && (
          <div className="flex items-center gap-3 p-4 bg-surface rounded-xl">
            <Users size={18} className="text-brand shrink-0" />
            <div>
              <p className="text-xs text-muted">Max Students</p>
              <p className="text-sm font-semibold text-dark">{cls.maxStudents}</p>
            </div>
          </div>
        )}
      </div>

      {/* Upload Permission Banner */}
      {cls.isUploadEnabled && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4">
          <p className="text-sm font-semibold text-green-700">✓ Uploads are currently enabled for this class</p>
        </div>
      )}

      {/* Topics */}
      <Card>
        <CardHeader>
          <CardTitle>Topics</CardTitle>
          <span className="text-sm text-muted">{topics.length} topic{topics.length !== 1 ? 's' : ''}</span>
        </CardHeader>
        {topicsLoading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : topics.length === 0 ? (
          <EmptyState
            title="No topics yet"
            description="Your instructor hasn't added any topics to this class yet."
            icon={<BookOpen size={24} />}
          />
        ) : (
          <div className="space-y-3">
            {topics.map((topic) => (
              <div
                key={topic.topicId}
                className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center shrink-0 text-brand font-bold text-sm">
                  {topic.sequenceNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-dark text-sm">{topic.topicName}</p>
                  {topic.description && (
                    <p className="text-xs text-muted mt-0.5 line-clamp-2">{topic.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted flex-wrap">
                    {topic.dueDate && (
                      <span>Due: {new Date(topic.dueDate).toLocaleDateString()}</span>
                    )}
                    {topic.maxDurationMinutes && (
                      <span>Max: {topic.maxDurationMinutes}min</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default StudentClassDetailPage;
