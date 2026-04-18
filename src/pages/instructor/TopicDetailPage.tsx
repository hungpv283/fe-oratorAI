import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, FileText, CheckCircle, XCircle, Clock,
  Users, Upload, UploadCloud, Eye,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import Avatar from '@/components/ui/Avatar';
import { PresentationStatusBadge, ApprovalBadge } from '@/components/shared/StatusBadge';
import classApi from '@/services/api/classApi';
import instructorApi from '@/services/api/instructorApi';
import toast from 'react-hot-toast';
import type { Topic } from '@/types/course.types';
import type { Presentation } from '@/types/presentation.types';
import { format } from 'date-fns';

const InstructorTopicDetailPage: React.FC = () => {
  const { classId, topicId } = useParams<{ classId: string; topicId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cId = Number(classId);
  const tId = Number(topicId);

  // Get class detail (contains topic info)
  const { data: clsData, isLoading: clsLoading } = useQuery({
    queryKey: ['class', cId],
    queryFn: () => classApi.getClassById(cId),
    enabled: !!cId,
  });

  // Get pending presentations filtered by topic
  const { data: pendingData, isLoading: pendingLoading } = useQuery({
    queryKey: ['pending-approvals', cId],
    queryFn: () => instructorApi.getPendingApprovals({ classId: cId }),
    enabled: !!cId,
  });

  const { data: approvedData } = useQuery({
    queryKey: ['approved-presentations', cId],
    queryFn: () => instructorApi.getApprovedPresentations({ classId: cId }),
    enabled: !!cId,
  });

  // Get upload permission
  const { data: permData, isLoading: permLoading } = useQuery({
    queryKey: ['upload-permission', cId],
    queryFn: () => classApi.getUploadPermission(cId),
    enabled: !!cId,
  });

  const cls = clsData?.data?.class as any | undefined;
  const topic: Topic | undefined = cls?.topics?.find((t: Topic) => t.topicId === tId);

  const pendingList: Presentation[] = Array.isArray(pendingData?.data?.data?.presentations)
    ? pendingData.data.data.presentations.filter((p: Presentation) => p.topicId === tId)
    : [];

  const approvedList: Presentation[] = Array.isArray(approvedData?.data?.data?.presentations)
    ? approvedData.data.data.presentations.filter((p: Presentation) => p.topicId === tId)
    : [];

  const uploadPerm = permData?.data?.data as { isUploadEnabled: boolean; uploadStartDate?: string; uploadEndDate?: string } | undefined;

  // Toggle upload permission
  const toggleMutation = useMutation({
    mutationFn: (enabled: boolean) =>
      classApi.setUploadPermission(cId, { isUploadEnabled: enabled }),
    onSuccess: () => {
      toast.success('Đã cập nhật quyền upload');
      queryClient.invalidateQueries({ queryKey: ['upload-permission', cId] });
    },
    onError: () => toast.error('Không thể cập nhật quyền upload'),
  });

  // Approve / Unapprove
  const approveMutation = useMutation({
    mutationFn: (pId: number) => instructorApi.approveSubmission(pId),
    onSuccess: () => {
      toast.success('Đã duyệt!');
      queryClient.invalidateQueries({ queryKey: ['pending-approvals', cId] });
      queryClient.invalidateQueries({ queryKey: ['approved-presentations', cId] });
    },
    onError: () => toast.error('Không thể duyệt'),
  });

  const unapproveMutation = useMutation({
    mutationFn: (pId: number) => instructorApi.unapproveSubmission(pId),
    onSuccess: () => {
      toast.success('Đã huỷ duyệt');
      queryClient.invalidateQueries({ queryKey: ['pending-approvals', cId] });
      queryClient.invalidateQueries({ queryKey: ['approved-presentations', cId] });
    },
    onError: () => toast.error('Không thể huỷ duyệt'),
  });

  if (clsLoading || pendingLoading) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  }

  const allPresentations = [...pendingList, ...approvedList];

  return (
    <div className="space-y-6 page-enter">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-brand text-sm font-medium hover:underline"
      >
        <ArrowLeft size={16} /> Quay lại
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted font-semibold mb-0.5">
            {cls?.classCode} · {cls?.course?.courseName}
          </p>
          <h1 className="text-2xl font-bold text-dark">
            {topic ? `Topic ${topic.sequenceNumber}: ${topic.topicName}` : `Topic #${tId}`}
          </h1>
          {topic?.description && (
            <p className="text-muted text-sm mt-1">{topic.description}</p>
          )}
        </div>

        {/* Upload permission toggle */}
        <Button
          variant={uploadPerm?.isUploadEnabled ? 'danger' : 'primary'}
          size="sm"
          icon={<UploadCloud size={14} />}
          loading={toggleMutation.isPending || permLoading}
          onClick={() => toggleMutation.mutate(!uploadPerm?.isUploadEnabled)}
        >
          {uploadPerm?.isUploadEnabled ? 'Tắt upload' : 'Bật upload'}
        </Button>
      </div>

      {/* Topic info cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: FileText, label: 'Tổng bài nộp', value: allPresentations.length, color: 'bg-blue-50 text-blue-600' },
          { icon: Clock, label: 'Chờ duyệt', value: pendingList.length, color: 'bg-amber-50 text-amber-600' },
          { icon: CheckCircle, label: 'Đã duyệt', value: approvedList.length, color: 'bg-emerald-50 text-emerald-600' },
          {
            icon: Upload,
            label: 'Upload',
            value: uploadPerm?.isUploadEnabled ? 'Đang mở' : 'Đóng',
            color: uploadPerm?.isUploadEnabled ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500',
          },
        ].map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon size={16} />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted font-semibold">{label}</p>
                <p className="font-bold text-dark">{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Due date */}
      {topic?.dueDate && (
        <div className="flex items-center gap-2 text-sm text-muted p-3 bg-amber-50 border border-amber-100 rounded-xl">
          <Clock size={16} className="text-amber-500 shrink-0" />
          Hạn nộp: <span className="font-medium text-dark">{format(new Date(topic.dueDate), 'dd/MM/yyyy HH:mm')}</span>
        </div>
      )}

      {/* Submissions list */}
      <Card padding="none">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-dark flex items-center gap-2">
            <Users size={16} className="text-brand" /> Bài thuyết trình ({allPresentations.length})
          </h2>
        </div>

        {allPresentations.length === 0 ? (
          <div className="py-12 text-center text-muted text-sm">
            Chưa có bài thuyết trình nào cho topic này.
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {allPresentations.map((p) => (
              <div key={p.presentationId} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                <Avatar
                  name={p.student?.fullName || p.student?.firstName}
                  src={p.student?.avatar}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark truncate">{p.title}</p>
                  <p className="text-xs text-muted mt-0.5">
                    {p.student?.fullName || `Student #${p.studentId}`}
                    {p.submissionDate && (
                      <> · {format(new Date(p.submissionDate), 'dd/MM/yyyy')}</>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PresentationStatusBadge status={p.status} />
                  <ApprovalBadge approved={p.instructorApproved} />
                  <Link
                    to={`/instructor/presentations/${p.presentationId}`}
                    className="p-1.5 rounded-lg hover:bg-brand/10 text-brand transition-colors"
                    title="Xem chi tiết"
                  >
                    <Eye size={15} />
                  </Link>
                  {p.instructorApproved ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={<XCircle size={13} />}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 !py-1"
                      onClick={() => unapproveMutation.mutate(p.presentationId)}
                      loading={unapproveMutation.isPending}
                    >
                      Huỷ
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      icon={<CheckCircle size={13} />}
                      className="!py-1"
                      onClick={() => approveMutation.mutate(p.presentationId)}
                      loading={approveMutation.isPending}
                    >
                      Duyệt
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default InstructorTopicDetailPage;
