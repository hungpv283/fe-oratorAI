import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Calendar, Clock } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import EmptyState from '@/components/shared/EmptyState';
import Spinner from '@/components/ui/Spinner';
import enrollmentApi from '@/services/api/enrollmentApi';
import type { Topic } from '@/types/course.types';

const StudentTopicsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['my-topics'],
    queryFn: () => enrollmentApi.listMyTopics(),
  });

  const topics = (data?.data?.data || []) as Topic[];

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="My Topics"
        description="Topics you have enrolled in across all classes"
      />

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" label="Loading topics..." /></div>
      ) : topics.length === 0 ? (
        <EmptyState
          title="No topics yet"
          description="Enroll in topics from your class pages to get started"
          icon={<ClipboardList size={24} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topics.map((topic) => (
            <Card key={topic.topicId} hover>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center shrink-0 text-purple-700 font-bold text-sm">
                  {topic.sequenceNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-dark text-sm">{topic.topicName}</h3>
                  {topic.description && (
                    <p className="text-xs text-muted mt-0.5 line-clamp-2">{topic.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted">
                    {topic.dueDate && (
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        Due {new Date(topic.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    {topic.maxDurationMinutes && (
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {topic.maxDurationMinutes}min max
                      </span>
                    )}
                  </div>
                  {topic.requirements && (
                    <div className="mt-2 p-2 bg-surface rounded-lg">
                      <p className="text-xs text-muted">{topic.requirements}</p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentTopicsPage;
