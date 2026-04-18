import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Key, Users, Calendar, BookOpen } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { ClassStatusBadge } from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import Spinner from '@/components/ui/Spinner';
import enrollmentApi from '@/services/api/enrollmentApi';
import toast from 'react-hot-toast';
import type { Class } from '@/types/class.types';

const StudentClassesPage: React.FC = () => {
  const [joinOpen, setJoinOpen] = useState(false);
  const [enrollKey, setEnrollKey] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-classes'],
    queryFn: () => enrollmentApi.getMyClasses(),
  });

  const classes = (data?.data?.data || []) as Class[];

  const joinMutation = useMutation({
    mutationFn: () => enrollmentApi.joinClass(enrollKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-classes'] });
      setJoinOpen(false);
      setEnrollKey('');
      toast.success('Successfully joined the class!');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to join class.';
      toast.error(msg);
    },
  });

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="My Classes"
        description="Classes you are currently enrolled in"
        actions={
          <Button icon={<Key size={16} />} onClick={() => setJoinOpen(true)}>
            Join Class
          </Button>
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" label="Loading classes..." />
        </div>
      ) : classes.length === 0 ? (
        <EmptyState
          title="No classes yet"
          description="Join a class using an enrollment key from your instructor"
          icon={<BookOpen size={24} />}
          action={
            <Button icon={<Key size={16} />} onClick={() => setJoinOpen(true)}>
              Join a Class
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {classes.map((cls: Class) => (
            <Link key={cls.classId} to={`/student/classes/${cls.classId}`}>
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
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Join Class Modal */}
      <Modal
        isOpen={joinOpen}
        onClose={() => { setJoinOpen(false); setEnrollKey(''); }}
        title="Join a Class"
        description="Enter the enrollment key provided by your instructor"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setJoinOpen(false)}>Cancel</Button>
            <Button
              onClick={() => joinMutation.mutate()}
              loading={joinMutation.isPending}
              disabled={!enrollKey.trim()}
            >
              Join Class
            </Button>
          </>
        }
      >
        <Input
          label="Enrollment Key"
          placeholder="Enter class enrollment key"
          leftIcon={<Key size={16} />}
          value={enrollKey}
          onChange={(e) => setEnrollKey(e.target.value)}
          id="enroll-key-input"
        />
      </Modal>
    </div>
  );
};

export default StudentClassesPage;
