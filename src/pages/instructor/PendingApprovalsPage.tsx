import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CheckCircle, XCircle, ExternalLink, Clock, FileText } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { PresentationStatusBadge } from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import Spinner from '@/components/ui/Spinner';
import instructorApi from '@/services/api/instructorApi';
import toast from 'react-hot-toast';
import type { Presentation } from '@/types/presentation.types';
import { format } from 'date-fns';

type Tab = 'pending' | 'approved';

const PendingApprovalsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>('pending');

  const { data: pendingData, isLoading: pendingLoading } = useQuery({
    queryKey: ['pending-approvals'],
    queryFn: () => instructorApi.getPendingApprovals(),
  });

  const { data: approvedData, isLoading: approvedLoading } = useQuery({
    queryKey: ['approved-presentations'],
    queryFn: () => instructorApi.getApprovedPresentations(),
  });

  const pendingList: Presentation[] = Array.isArray(pendingData?.data?.data?.presentations)
    ? pendingData.data.data.presentations
    : [];
  const approvedList: Presentation[] = Array.isArray(approvedData?.data?.data?.presentations)
    ? approvedData.data.data.presentations
    : [];

  const totalPending = pendingData?.data?.data?.total ?? pendingList.length;
  const totalApproved = approvedData?.data?.data?.total ?? approvedList.length;

  const approveMutation = useMutation({
    mutationFn: (id: number) => instructorApi.approveSubmission(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-approvals'] });
      queryClient.invalidateQueries({ queryKey: ['approved-presentations'] });
      toast.success('Đã duyệt bài!');
    },
    onError: () => toast.error('Không thể duyệt'),
  });

  const unapproveMutation = useMutation({
    mutationFn: (id: number) => instructorApi.unapproveSubmission(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-approvals'] });
      queryClient.invalidateQueries({ queryKey: ['approved-presentations'] });
      toast.success('Đã huỷ duyệt');
    },
    onError: () => toast.error('Không thể huỷ duyệt'),
  });

  const isLoading = pendingLoading || approvedLoading;
  const currentList = activeTab === 'pending' ? pendingList : approvedList;

  const PresentationCard: React.FC<{ p: Presentation }> = ({ p }) => (
    <Card>
      <div className="flex items-start gap-4">
        <Avatar name={p.student?.fullName || p.student?.firstName} src={p.student?.avatar} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <h3 className="font-semibold text-dark text-sm">{p.title}</h3>
              <p className="text-xs text-muted mt-0.5">
                {p.student?.fullName || p.student?.email || `Student #${p.studentId}`}
                {p.topic?.topicName && <> · {p.topic.topicName}</>}
              </p>
              {(p.submissionDate || p.createdAt) && (
                <p className="text-xs text-muted mt-0.5">
                  {format(new Date(p.submissionDate || p.createdAt!), 'dd/MM/yyyy HH:mm')}
                </p>
              )}
            </div>
            <PresentationStatusBadge status={p.status} />
          </div>

          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <Link
              to={`/instructor/presentations/${p.presentationId}`}
              className="inline-flex items-center gap-1.5 text-xs text-brand hover:underline font-medium"
            >
              <ExternalLink size={12} /> Xem chi tiết
            </Link>
            {activeTab === 'approved' ? (
              <Button
                size="sm"
                variant="ghost"
                icon={<XCircle size={13} />}
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={() => unapproveMutation.mutate(p.presentationId)}
                loading={unapproveMutation.isPending}
              >
                Huỷ duyệt
              </Button>
            ) : (
              <Button
                size="sm"
                icon={<CheckCircle size={13} />}
                onClick={() => approveMutation.mutate(p.presentationId)}
                loading={approveMutation.isPending}
              >
                Duyệt
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="Duyệt bài thuyết trình"
        description="Quản lý và duyệt các bài trình bày của sinh viên"
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          className={`p-5 rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'pending'
              ? 'bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200 shadow-sm'
              : 'bg-white border-gray-100 hover:border-orange-100'
          }`}
          onClick={() => setActiveTab('pending')}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted font-medium">Chờ duyệt</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{totalPending}</p>
              <p className="text-xs text-muted mt-1">bài thuyết trình</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center">
              <Clock size={26} className="text-orange-600" />
            </div>
          </div>
        </div>

        <div
          className={`p-5 rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'approved'
              ? 'bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200 shadow-sm'
              : 'bg-white border-gray-100 hover:border-emerald-100'
          }`}
          onClick={() => setActiveTab('approved')}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted font-medium">Đã duyệt</p>
              <p className="text-3xl font-bold text-emerald-600 mt-1">{totalApproved}</p>
              <p className="text-xs text-muted mt-1">bài thuyết trình</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle size={26} className="text-emerald-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex border-b border-gray-200">
        {([
          { key: 'pending', label: `Chờ duyệt (${totalPending})`, icon: Clock },
          { key: 'approved', label: `Đã duyệt (${totalApproved})`, icon: CheckCircle },
        ] as { key: Tab; label: string; icon: React.FC<any> }[]).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === key
                ? 'border-brand text-brand'
                : 'border-transparent text-muted hover:text-dark'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : currentList.length === 0 ? (
        <EmptyState
          title={activeTab === 'pending' ? 'Không có bài chờ duyệt!' : 'Chưa có bài nào được duyệt'}
          description={
            activeTab === 'pending'
              ? 'Tất cả bài thuyết trình đã được xử lý'
              : 'Bài đã duyệt sẽ xuất hiện ở đây'
          }
          icon={activeTab === 'pending' ? <CheckCircle size={24} /> : <FileText size={24} />}
        />
      ) : (
        <div className="space-y-3">
          {currentList.map((p) => (
            <PresentationCard key={p.presentationId} p={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingApprovalsPage;
