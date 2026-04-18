import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, User, BookOpen, Clock, Calendar, CheckCircle,
  XCircle, FileText, AlertTriangle, Play, Star,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import { PresentationStatusBadge } from '@/components/shared/StatusBadge';
import presentationApi from '@/services/api/presentationApi';
import aiReportApi from '@/services/api/aiReportApi';
import toast from 'react-hot-toast';
import type { Presentation, AIReport, CriteriaScore } from '@/types/presentation.types';
import { format } from 'date-fns';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ReportStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg: Record<string, { label: string; cls: string }> = {
    pending: { label: 'Chờ duyệt', cls: 'bg-amber-100 text-amber-700' },
    pending_review: { label: 'Chờ duyệt', cls: 'bg-amber-100 text-amber-700' },
    confirmed: { label: 'Đã xác nhận', cls: 'bg-emerald-100 text-emerald-700' },
    rejected: { label: 'Đã từ chối', cls: 'bg-red-100 text-red-700' },
  };
  const c = cfg[status] || { label: status, cls: 'bg-gray-100 text-gray-600' };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${c.cls}`}>{c.label}</span>
  );
};

// Score bar component
const ScoreBar: React.FC<{ score: number; max: number }> = ({ score, max }) => {
  const pct = max > 0 ? Math.round((score / max) * 100) : 0;
  const color = pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-semibold text-dark min-w-[48px] text-right">
        {score}/{max}
      </span>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const InstructorPresentationDetailPage: React.FC = () => {
  const { presentationId } = useParams<{ presentationId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const id = Number(presentationId);

  // Confirm modal state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmGrade, setConfirmGrade] = useState<string>('');
  const [confirmFeedback, setConfirmFeedback] = useState('');

  // ── Queries ──────────────────────────────────────────────────────────────────
  const { data: presData, isLoading: presLoading } = useQuery({
    queryKey: ['presentation', id],
    queryFn: () => presentationApi.getPresentationById(id),
    enabled: !!id,
  });

  const { data: reportData, isLoading: reportLoading, refetch: refetchReport } = useQuery({
    queryKey: ['ai-report-by-presentation', id],
    queryFn: () => aiReportApi.getReportByPresentation(id),
    enabled: !!id,
    retry: false,
  });

  const presentation = presData?.data?.data as Presentation | undefined;
  const report = reportData?.data?.data as AIReport | undefined;
  const criteriaScores: CriteriaScore[] = Array.isArray(report?.criteriaScores)
    ? report.criteriaScores
    : [];

  // ── Mutations ────────────────────────────────────────────────────────────────
  const confirmMutation = useMutation({
    mutationFn: () =>
      aiReportApi.confirmReport(report!.reportId, {
        feedbackOfInstructor: confirmFeedback.trim(),
        gradeForInstructor: Number(confirmGrade),
      }),
    onSuccess: () => {
      toast.success('Đã xác nhận báo cáo AI!');
      setConfirmOpen(false);
      setConfirmFeedback('');
      setConfirmGrade('');
      queryClient.invalidateQueries({ queryKey: ['ai-report-by-presentation', id] });
      queryClient.invalidateQueries({ queryKey: ['pending-approvals'] });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Không thể xác nhận báo cáo';
      toast.error(msg);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => aiReportApi.rejectReport(report!.reportId),
    onSuccess: () => {
      toast.success('Đã từ chối báo cáo AI');
      refetchReport();
    },
    onError: () => toast.error('Không thể từ chối báo cáo'),
  });

  const approveMutation = useMutation({
    mutationFn: () => {
      const approveApi = import('@/services/api/instructorApi').then(m =>
        m.default.approveSubmission(id)
      );
      return approveApi;
    },
    onSuccess: () => {
      toast.success('Đã duyệt cho nộp bài!');
      queryClient.invalidateQueries({ queryKey: ['presentation', id] });
      queryClient.invalidateQueries({ queryKey: ['pending-approvals'] });
    },
    onError: () => toast.error('Không thể duyệt bài'),
  });

  const unapproveMutation = useMutation({
    mutationFn: () => {
      return import('@/services/api/instructorApi').then(m =>
        m.default.unapproveSubmission(id)
      );
    },
    onSuccess: () => {
      toast.success('Đã huỷ duyệt');
      queryClient.invalidateQueries({ queryKey: ['presentation', id] });
      queryClient.invalidateQueries({ queryKey: ['pending-approvals'] });
    },
    onError: () => toast.error('Không thể huỷ duyệt'),
  });

  // ── Loading / Error ───────────────────────────────────────────────────────────
  if (presLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!presentation) {
    return (
      <div className="space-y-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-brand text-sm hover:underline">
          <ArrowLeft size={16} /> Quay lại
        </button>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
          Không tìm thấy bài thuyết trình.
        </div>
      </div>
    );
  }

  const studentName = presentation.student
    ? `${presentation.student.firstName || ''} ${presentation.student.lastName || ''}`.trim()
    : `Student #${presentation.studentId}`;

  const overallPct = report?.overallScore != null
    ? Math.round(Number(report.overallScore) * 100)
    : null;

  const overallOutOf10 = report?.overallScore != null
    ? (Number(report.overallScore) * 10).toFixed(1)
    : null;

  const canConfirm = report &&
    report.status !== 'confirmed' &&
    report.status !== 'rejected';

  const canReject = report &&
    report.status !== 'rejected';

  // ── Stat cards ────────────────────────────────────────────────────────────────
  const statCards = [
    {
      icon: User,
      label: 'Sinh viên',
      value: studentName,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: BookOpen,
      label: 'Topic',
      value: presentation.topic?.topicName || `Topic #${presentation.topicId}`,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: Clock,
      label: 'Thời lượng',
      value: presentation.durationSeconds
        ? `${Math.floor(presentation.durationSeconds / 60)}m ${presentation.durationSeconds % 60}s`
        : '—',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      icon: Calendar,
      label: 'Ngày tạo',
      value: presentation.createdAt
        ? format(new Date(presentation.createdAt), 'dd/MM/yyyy')
        : '—',
      color: 'bg-purple-50 text-purple-600',
    },
  ];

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
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-dark truncate">{presentation.title}</h1>
          {presentation.description && (
            <p className="text-muted text-sm mt-1">{presentation.description}</p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <PresentationStatusBadge status={presentation.status} />
          {presentation.instructorApproved ? (
            <Button
              size="sm"
              variant="ghost"
              className="text-red-500 hover:text-red-600 hover:bg-red-50"
              icon={<XCircle size={14} />}
              onClick={() => unapproveMutation.mutate()}
              loading={unapproveMutation.isPending}
            >
              Huỷ duyệt
            </Button>
          ) : (
            <Button
              size="sm"
              icon={<CheckCircle size={14} />}
              onClick={() => approveMutation.mutate()}
              loading={approveMutation.isPending}
            >
              Duyệt nộp bài
            </Button>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wide text-muted font-semibold">{label}</p>
                <p className="font-semibold text-dark text-sm truncate">{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Slides preview */}
      {presentation.slides && presentation.slides.length > 0 && (
        <Card>
          <h2 className="text-sm font-semibold text-dark mb-3 flex items-center gap-2">
            <FileText size={16} className="text-brand" /> Slides ({presentation.slides.length})
          </h2>
          <div className="flex gap-3 flex-wrap">
            {presentation.slides.map((slide, i) => (
              <a
                key={slide.slideId}
                href={slide.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 hover:border-brand hover:bg-brand-50 transition-colors text-sm text-dark"
              >
                <FileText size={14} className="text-brand" />
                Slide {i + 1}
              </a>
            ))}
          </div>
        </Card>
      )}

      {/* Audio */}
      {presentation.audioRecord && (
        <Card>
          <h2 className="text-sm font-semibold text-dark mb-3 flex items-center gap-2">
            <Play size={16} className="text-brand" /> Audio Recording
          </h2>
          <audio controls className="w-full" src={presentation.audioRecord.fileUrl}>
            Your browser does not support audio.
          </audio>
        </Card>
      )}

      {/* AI Report */}
      <Card>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="text-base font-semibold text-dark flex items-center gap-2">
            <Star size={16} className="text-amber-500" /> Kết quả đánh giá AI
            {report && <ReportStatusBadge status={report.status} />}
          </h2>

          {/* Actions */}
          {report && (
            <div className="flex items-center gap-2">
              {canReject && (
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<XCircle size={14} />}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={() => rejectMutation.mutate()}
                  loading={rejectMutation.isPending}
                >
                  Từ chối
                </Button>
              )}
              {canConfirm && (
                <Button
                  size="sm"
                  icon={<CheckCircle size={14} />}
                  onClick={() => setConfirmOpen(true)}
                >
                  Xác nhận báo cáo
                </Button>
              )}
            </div>
          )}
        </div>

        {reportLoading ? (
          <div className="py-10 flex justify-center"><Spinner /></div>
        ) : !report ? (
          <div className="py-10 text-center text-muted text-sm">
            <AlertTriangle size={24} className="mx-auto mb-2 text-amber-500" />
            Chưa có báo cáo AI. Báo cáo sẽ được tạo sau khi sinh viên nộp bài.
          </div>
        ) : (
          <div className="space-y-4">
            {/* Overall Score */}
            {overallPct !== null && (
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
                <div className="relative w-16 h-16 shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                    <circle
                      cx="18" cy="18" r="15.9" fill="none"
                      stroke={overallPct >= 70 ? '#10b981' : overallPct >= 40 ? '#f59e0b' : '#ef4444'}
                      strokeWidth="3"
                      strokeDasharray={`${overallPct} ${100 - overallPct}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-dark">
                    {overallPct}%
                  </span>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted font-semibold">Điểm tổng (AI)</p>
                  <p className="text-2xl font-bold text-dark">{overallOutOf10}<span className="text-muted text-sm font-normal">/10</span></p>
                  {report.status === 'confirmed' && report.gradeForInstructor != null && (
                    <p className="text-sm text-emerald-600 font-medium mt-0.5">
                      Điểm GV: {report.gradeForInstructor}/10
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Feedback tổng */}
            {report.feedback && (
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-xs uppercase tracking-wide text-muted font-semibold mb-1">Nhận xét tổng</p>
                <p className="text-sm text-dark leading-relaxed">{report.feedback}</p>
              </div>
            )}

            {/* Feedback của GV */}
            {report.status === 'confirmed' && report.feedbackOfInstructor && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                <p className="text-xs uppercase tracking-wide text-emerald-600 font-semibold mb-1">Nhận xét Giảng viên</p>
                <p className="text-sm text-dark leading-relaxed">{report.feedbackOfInstructor}</p>
              </div>
            )}

            {/* Criteria Scores */}
            {criteriaScores.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-dark">Chi tiết theo tiêu chí</p>
                {criteriaScores.map((c) => (
                  <div key={c.criteriaId} className="p-4 rounded-xl border border-gray-100 bg-white">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-dark">{c.criteriaName}</p>
                      {c.weight != null && (
                        <span className="text-xs text-muted bg-gray-100 px-2 py-0.5 rounded-full">
                          Trọng số: {c.weight}%
                        </span>
                      )}
                    </div>
                    <ScoreBar score={c.score} max={c.maxScore} />
                    {c.feedback && (
                      <p className="text-xs text-muted mt-2 leading-relaxed">{c.feedback}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* ── Confirm Modal ──────────────────────────────────────────────────────── */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-dark">Xác nhận báo cáo AI</h3>

            <div>
              <label className="text-sm font-medium text-dark block mb-1">
                Điểm cuối cùng (0 – 10) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={0}
                max={10}
                step={0.5}
                value={confirmGrade}
                onChange={e => setConfirmGrade(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand text-sm"
                placeholder="VD: 8.5"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-dark block mb-1">
                Nhận xét của Giảng viên <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={confirmFeedback}
                onChange={e => setConfirmFeedback(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand text-sm resize-none"
                placeholder="Nhập nhận xét của bạn về bài thuyết trình..."
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <Button
                variant="secondary"
                onClick={() => { setConfirmOpen(false); setConfirmFeedback(''); setConfirmGrade(''); }}
              >
                Huỷ
              </Button>
              <Button
                icon={<CheckCircle size={14} />}
                loading={confirmMutation.isPending}
                disabled={
                  !confirmFeedback.trim() ||
                  confirmGrade === '' ||
                  Number(confirmGrade) < 0 ||
                  Number(confirmGrade) > 10
                }
                onClick={() => confirmMutation.mutate()}
              >
                Xác nhận
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorPresentationDetailPage;
