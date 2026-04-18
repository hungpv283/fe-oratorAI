import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Users, Key, Upload, Plus, ClipboardList, RefreshCw, Copy, Check } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { ClassStatusBadge } from '@/components/shared/StatusBadge';
import Spinner from '@/components/ui/Spinner';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Avatar from '@/components/ui/Avatar';
import classApi from '@/services/api/classApi';
import aiReportApi from '@/services/api/aiReportApi';
import toast from 'react-hot-toast';
import type { Class, EnrollKey } from '@/types/class.types';
import type { User } from '@/types/user.types';
import type { Topic } from '@/types/course.types';
import type { AIReport } from '@/types/presentation.types';

const InstructorClassDetailPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const id = Number(classId);
  const queryClient = useQueryClient();
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [topicName, setTopicName] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'reports' | 'keys'>('overview');

  const { data: clsData, isLoading } = useQuery({
    queryKey: ['class', id],
    queryFn: () => classApi.getClassById(id),
  });

  const { data: studentsData } = useQuery({
    queryKey: ['class-students', id],
    queryFn: () => classApi.getClassStudents(id),
    enabled: activeTab === 'students',
  });

  const { data: keysData } = useQuery({
    queryKey: ['enroll-keys', id],
    queryFn: () => classApi.getEnrollKeys(id),
    enabled: activeTab === 'keys',
  });

  const { data: reportsData } = useQuery({
    queryKey: ['class-reports', id],
    queryFn: () => aiReportApi.getReportsByClass(id),
    enabled: activeTab === 'reports',
  });

  const { data: topicsData } = useQuery({
    queryKey: ['class-topics', id],
    queryFn: () => classApi.getTopicsByClass(id),
  });

  // getClassById → { success, class: {...} } — note: key is 'class', not 'data'
  const cls = clsData?.data?.class as Class | undefined;
  // getClassStudents → { success, data: User[] }
  const students: User[] = Array.isArray(studentsData?.data?.data) ? (studentsData.data.data as User[]) : [];
  // getEnrollKeys → { success, data: EnrollKey[] }
  const keys: EnrollKey[] = Array.isArray(keysData?.data?.data) ? (keysData.data.data as EnrollKey[]) : [];
  // getReportsByClass → check shape
  const reportsRaw = reportsData?.data?.data;
  const reports: AIReport[] = Array.isArray(reportsRaw) ? reportsRaw as AIReport[] : [];
  // getTopicsByClass → { success, topics: [] } — note: key is 'topics', not 'data'
  const topicsRaw = topicsData?.data?.topics;
  const topics: Topic[] = Array.isArray(topicsRaw) ? topicsRaw as Topic[] : [];

  const createTopicMutation = useMutation({
    mutationFn: () => classApi.createTopic(id, { topicName, sequenceNumber: topics.length + 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['class-topics', id] });
      setTopicModalOpen(false);
      setTopicName('');
      toast.success('Topic created');
    },
    onError: () => toast.error('Failed to create topic'),
  });

  const rotateKeyMutation = useMutation({
    mutationFn: () => classApi.rotateEnrollKey(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enroll-keys', id] });
      toast.success('Enrollment key rotated');
    },
  });

  const createKeyMutation = useMutation({
    mutationFn: () => classApi.createEnrollKey(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enroll-keys', id] });
      toast.success('Enrollment key created');
    },
  });

  const toggleUploadMutation = useMutation({
    mutationFn: (enabled: boolean) => classApi.setUploadPermission(id, { isUploadEnabled: enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['class', id] });
      toast.success('Upload permission updated');
    },
  });

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!cls) return <div className="text-center py-20 text-muted">Class not found.</div>;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'students', label: 'Students' },
    { id: 'reports', label: 'AI Reports' },
    { id: 'keys', label: 'Enroll Keys' },
  ] as const;

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/instructor/classes" className="p-2 rounded-lg hover:bg-gray-100 text-muted">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-dark">{cls.course?.courseName || cls.classCode}</h1>
            <ClassStatusBadge status={cls.status} />
          </div>
          <p className="text-muted text-sm mt-0.5">{cls.classCode}</p>
        </div>
        <Button
          variant={cls.isUploadEnabled ? 'danger' : 'primary'}
          size="sm"
          icon={<Upload size={14} />}
          onClick={() => toggleUploadMutation.mutate(!cls.isUploadEnabled)}
          loading={toggleUploadMutation.isPending}
        >
          {cls.isUploadEnabled ? 'Disable Uploads' : 'Enable Uploads'}
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-dark'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Topics</CardTitle>
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setTopicModalOpen(true)}>
                Add Topic
              </Button>
            </CardHeader>
            {topics.length === 0 ? (
              <p className="text-sm text-muted text-center py-6">No topics yet. Add one to get started.</p>
            ) : (
              <div className="space-y-2">
                {topics.map((t) => (
                  <Link
                    key={t.topicId}
                    to={`/instructor/classes/${id}/topics/${t.topicId}`}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-brand/30 hover:bg-brand-50/40 transition-colors group"
                  >
                    <span className="w-7 h-7 rounded-lg bg-brand-50 flex items-center justify-center text-brand text-xs font-bold shrink-0">
                      {t.sequenceNumber}
                    </span>
                    <span className="text-sm font-medium text-dark flex-1">{t.topicName}</span>
                    <span className="text-xs text-brand opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <Card>
          <CardHeader>
            <CardTitle>Students ({students.length})</CardTitle>
            <Link
              to={`/instructor/classes/${id}/students`}
              className="text-xs text-brand hover:underline flex items-center gap-1"
            >
              Xem tất cả →
            </Link>
          </CardHeader>
          <div className="space-y-3">
            {students.map((s) => (
              <div key={s.userId} className="flex items-center gap-3">
                <Avatar name={s.fullName} src={s.avatar} size="sm" />
                <div>
                  <p className="text-sm font-medium text-dark">{s.fullName}</p>
                  <p className="text-xs text-muted">{s.email}</p>
                </div>
              </div>
            ))}
            {students.length === 0 && (
              <p className="text-sm text-muted text-center py-6">No students enrolled.</p>
            )}
          </div>
        </Card>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <Card>
          <CardHeader>
            <CardTitle>AI Reports ({reports.length})</CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.reportId} className="flex items-center justify-between p-3 rounded-lg border border-gray-100">
                <div>
                  <p className="text-sm font-medium text-dark">{r.presentation?.title || `Presentation #${r.presentationId}`}</p>
                  <p className="text-xs text-muted mt-0.5">Status: {r.status} · Score: {r.overallScore ?? '–'}</p>
                </div>
                <Link to={`/instructor/presentations/${r.presentationId}`} className="text-brand text-xs hover:underline">Xem →</Link>
              </div>
            ))}
            {reports.length === 0 && (
              <p className="text-sm text-muted text-center py-6">No AI reports yet.</p>
            )}
          </div>
        </Card>
      )}

      {/* Keys Tab */}
      {activeTab === 'keys' && (
        <Card>
          <CardHeader>
            <CardTitle>Enrollment Keys ({keys.length})</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" icon={<RefreshCw size={14} />} onClick={() => rotateKeyMutation.mutate()} loading={rotateKeyMutation.isPending}>
                Rotate
              </Button>
              <Button size="sm" icon={<Plus size={14} />} onClick={() => createKeyMutation.mutate()} loading={createKeyMutation.isPending}>
                New Key
              </Button>
            </div>
          </CardHeader>
          <div className="space-y-3">
            {keys.map((k) => (
              <div key={k.keyId} className="flex items-center justify-between p-3 rounded-lg border border-gray-100">
                <div>
                  <code className="text-sm font-mono text-dark">{k.keyValue}</code>
                  <p className="text-xs text-muted mt-0.5">{k.isActive ? 'Active' : 'Inactive'}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={copiedKey === k.keyValue ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                  onClick={() => copyKey(k.keyValue)}
                >
                  {copiedKey === k.keyValue ? 'Copied!' : 'Copy'}
                </Button>
              </div>
            ))}
            {keys.length === 0 && (
              <p className="text-sm text-muted text-center py-6">No enrollment keys. Create one above.</p>
            )}
          </div>
        </Card>
      )}

      {/* Topic Modal */}
      <Modal
        isOpen={topicModalOpen}
        onClose={() => setTopicModalOpen(false)}
        title="Create Topic"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTopicModalOpen(false)}>Cancel</Button>
            <Button onClick={() => createTopicMutation.mutate()} loading={createTopicMutation.isPending} disabled={!topicName.trim()}>
              Create
            </Button>
          </>
        }
      >
        <Input
          label="Topic Name"
          placeholder="e.g., Introduction to AI"
          value={topicName}
          onChange={(e) => setTopicName(e.target.value)}
          id="new-topic-name"
        />
      </Modal>
    </div>
  );
};

export default InstructorClassDetailPage;
