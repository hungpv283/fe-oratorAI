import React, { useMemo, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  BookOpen, ClipboardList, CheckCircle, BarChart3, ArrowRight,
  Clock, Upload, Star, Users,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Spinner from '@/components/ui/Spinner';
import Avatar from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/authStore';
import classApi from '@/services/api/classApi';
import aiReportApi from '@/services/api/aiReportApi';
import type { Class } from '@/types/class.types';
import type { AIReport } from '@/types/presentation.types';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const isClassExpired = (endDate?: string) => {
  if (!endDate) return false;
  return new Date(endDate) < new Date();
};

const timeAgo = (dateStr: string) => {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: vi });
  } catch {
    return dateStr;
  }
};

const ReportStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    pending_review: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
  };
  const label: Record<string, string> = {
    pending: 'Chờ duyệt', pending_review: 'Chờ duyệt',
    confirmed: 'Đã xác nhận', rejected: 'Đã từ chối',
  };
  return (
    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${cfg[status] || 'bg-gray-100 text-gray-600'}`}>
      {label[status] || status}
    </span>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────

const StatCard: React.FC<{
  label: string; value: string | number; icon: React.ReactNode;
  iconBg: string; description?: string;
}> = ({ label, value, icon, iconBg, description }) => (
  <Card>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-muted font-medium">{label}</p>
        <p className="text-3xl font-bold text-dark mt-1">{value}</p>
        {description && <p className="text-xs text-muted mt-1">{description}</p>}
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        {icon}
      </div>
    </div>
  </Card>
);

// ─── Main Page ────────────────────────────────────────────────────────────────

const InstructorDashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [reportTab, setReportTab] = useState<'all' | 'pending' | 'confirmed'>('all');

  // 1️⃣ Fetch my teaching classes
  const { data: classesData, isLoading: classesLoading } = useQuery({
    queryKey: ['my-teaching-classes'],
    queryFn: () => classApi.getMyTeachingClasses(),
  });

  const classes: Class[] = useMemo(() => {
    const raw = classesData?.data?.data;
    return Array.isArray(raw) ? raw : [];
  }, [classesData]);

  const activeClasses = useMemo(() => classes.filter(c => !isClassExpired(c.endDate)), [classes]);

  // 2️⃣ Fetch AI reports for EACH active class (parallel) — this is how the old project did it
  const reportQueries = useQueries({
    queries: activeClasses.map(cls => ({
      queryKey: ['class-ai-reports', cls.classId],
      queryFn: () => aiReportApi.getReportsByClass(cls.classId, { page: 1, limit: 100 }),
      enabled: activeClasses.length > 0,
    })),
  });

  const reportsLoading = reportQueries.some(q => q.isLoading);

  // Merge all reports từ mọi class
  const allReports: AIReport[] = useMemo(() => {
    const merged: AIReport[] = [];
    reportQueries.forEach(q => {
      const raw = q.data?.data?.data;
      if (Array.isArray(raw)) merged.push(...raw);
    });
    return merged.sort((a, b) => {
      const da = new Date(a.generatedAt || a.createdAt || 0).getTime();
      const db = new Date(b.generatedAt || b.createdAt || 0).getTime();
      return db - da;
    });
  }, [reportQueries]);

  // Stats tổng hợp
  const stats = useMemo(() => {
    const totalStudents = activeClasses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0);
    const pending = allReports.filter(r => r.status === 'pending' || r.status === 'pending_review').length;
    const confirmed = allReports.filter(r => r.status === 'confirmed').length;
    const scores = allReports
      .filter(r => r.status === 'confirmed' && r.overallScore != null)
      .map(r => Number(r.overallScore) * 10);
    const avgScore = scores.length > 0
      ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
      : null;
    return { totalStudents, pending, confirmed, total: allReports.length, avgScore };
  }, [activeClasses, allReports]);

  // Tab filter
  const filteredReports = useMemo(() => {
    if (reportTab === 'pending') return allReports.filter(r => r.status === 'pending' || r.status === 'pending_review');
    if (reportTab === 'confirmed') return allReports.filter(r => r.status === 'confirmed');
    return allReports;
  }, [allReports, reportTab]);

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title={`Xin chào, ${user?.firstName || 'Giảng viên'} 👋`}
        description="Tổng quan lớp học và bài thuyết trình sinh viên"
      />

      {/* ── Stat Cards ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Lớp đang dạy"
          value={classesLoading ? '—' : activeClasses.length}
          icon={<BookOpen size={22} className="text-blue-600" />}
          iconBg="bg-blue-50"
          description={`${classes.length} lớp tổng`}
        />
        <StatCard
          label="Tổng sinh viên"
          value={classesLoading ? '—' : stats.totalStudents}
          icon={<Users size={22} className="text-purple-600" />}
          iconBg="bg-purple-50"
          description="Theo lớp hoạt động"
        />
        <StatCard
          label="Chờ xác nhận"
          value={reportsLoading ? '—' : stats.pending}
          icon={<ClipboardList size={22} className="text-amber-600" />}
          iconBg="bg-amber-50"
          description={`${stats.confirmed} đã xác nhận`}
        />
        <StatCard
          label="Điểm TB (AI)"
          value={reportsLoading ? '—' : stats.avgScore ? `${stats.avgScore}/10` : '—'}
          icon={<BarChart3 size={22} className="text-emerald-600" />}
          iconBg="bg-emerald-50"
          description={`${stats.total} báo cáo AI`}
        />
      </div>

      {/* ── Main Content ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* AI Reports Table — col-span-2 */}
        <div className="lg:col-span-2">
          <Card padding="none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-wrap gap-3">
              <h2 className="text-base font-semibold text-dark flex items-center gap-2">
                <Star size={16} className="text-amber-500" />
                Báo cáo AI gần đây
                {allReports.length > 0 && (
                  <span className="text-xs bg-gray-100 text-muted px-2 py-0.5 rounded-full">
                    {allReports.length}
                  </span>
                )}
              </h2>
              {/* Tab filter */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 text-xs">
                {([
                  { key: 'all', label: 'Tất cả' },
                  { key: 'pending', label: 'Chờ duyệt' },
                  { key: 'confirmed', label: 'Đã xác nhận' },
                ] as { key: typeof reportTab; label: string }[]).map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setReportTab(key)}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                      reportTab === key
                        ? 'bg-white text-dark shadow-sm'
                        : 'text-muted hover:text-dark'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {reportsLoading && allReports.length === 0 ? (
              <div className="py-16 flex justify-center"><Spinner size="lg" /></div>
            ) : filteredReports.length === 0 ? (
              <div className="py-16 text-center text-muted text-sm">
                {reportTab === 'pending'
                  ? '🎉 Không có báo cáo nào chờ xác nhận'
                  : 'Chưa có báo cáo AI nào'}
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {filteredReports.slice(0, 10).map(r => {
                  const title = (r.submission as any)?.title || r.presentation?.title || `Presentation #${r.presentationId}`;
                  const presentationId = (r.submission as any)?.presentationId ?? r.presentationId;
                  const student = r.student || r.presentation?.student;
                  const name = student
                    ? `${student.firstName || ''} ${student.lastName || ''}`.trim() || student.email
                    : `Student #${r.presentation?.studentId || '—'}`;
                  const score = r.gradeForInstructor != null
                    ? r.gradeForInstructor
                    : r.overallScore != null
                      ? (Number(r.overallScore) * 10).toFixed(1)
                      : null;
                  return (
                    <Link
                      key={r.reportId}
                      to={`/instructor/presentations/${presentationId}`}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors group"
                    >
                      <Avatar name={name} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-dark truncate group-hover:text-brand transition-colors">
                          {title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="text-xs text-muted">{name}</span>
                          {(r.generatedAt || r.createdAt) && (
                            <span className="text-xs text-muted">
                              · {timeAgo(r.generatedAt || r.createdAt!)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {score !== null && (
                          <span className="text-xs font-semibold text-emerald-600">
                            {score}/10
                          </span>
                        )}
                        <ReportStatusBadge status={r.status || r.reportStatus || 'pending'} />
                        <span className="text-brand text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                          Xem →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {filteredReports.length > 10 && (
              <div className="px-6 py-3 border-t border-gray-100 text-center">
                <Link to="/instructor/pending" className="text-sm text-brand hover:underline">
                  Xem tất cả {filteredReports.length} báo cáo →
                </Link>
              </div>
            )}
          </Card>
        </div>

        {/* My Classes sidebar */}
        <div className="space-y-4">
          <Card padding="none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-dark flex items-center gap-2">
                <BookOpen size={16} className="text-brand" /> Lớp của tôi
              </h2>
              <Link to="/instructor/classes" className="text-sm text-brand hover:underline flex items-center gap-1">
                Tất cả <ArrowRight size={14} />
              </Link>
            </div>
            {classesLoading ? (
              <div className="py-12 flex justify-center"><Spinner /></div>
            ) : activeClasses.length === 0 ? (
              <div className="py-12 text-center text-muted text-sm">Chưa được phân công lớp nào</div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {activeClasses.slice(0, 6).map(cls => {
                  const classReports = reportQueries.find((_, i) => activeClasses[i]?.classId === cls.classId)?.data?.data?.data;
                  const pendingCount = Array.isArray(classReports)
                    ? classReports.filter((r: AIReport) => r.status === 'pending' || r.status === 'pending_review').length
                    : 0;
                  return (
                    <li key={cls.classId}>
                      <Link
                        to={`/instructor/classes/${cls.classId}`}
                        className="flex items-center gap-3 px-6 py-4 hover:bg-gray-50 transition-colors group"
                      >
                        <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center shrink-0">
                          <BookOpen size={16} className="text-brand" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-dark truncate group-hover:text-brand transition-colors">
                            {cls.course?.courseName || cls.classCode}
                          </p>
                          <p className="text-xs text-muted">{cls.classCode} · {cls.enrollmentCount || 0} SV</p>
                        </div>
                        {pendingCount > 0 && (
                          <span className="text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full shrink-0">
                            {pendingCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Recent Activity */}
          <Card>
            <h2 className="text-sm font-semibold text-dark mb-3 flex items-center gap-2">
              <Clock size={15} className="text-brand" /> Hoạt động gần đây
            </h2>
            {reportsLoading ? (
              <div className="py-6 flex justify-center"><Spinner /></div>
            ) : allReports.length === 0 ? (
              <p className="text-xs text-muted text-center py-4">Chưa có hoạt động</p>
            ) : (
              <div className="space-y-3">
                {allReports.slice(0, 6).map(r => {
                  const title = (r.submission as any)?.title || r.presentation?.title || `#${r.presentationId}`;
                  const student = r.student || r.presentation?.student;
                  const name = student
                    ? `${student.firstName || ''} ${student.lastName || ''}`.trim()
                    : 'Sinh viên';
                  const isConfirmed = r.status === 'confirmed';
                  return (
                    <div key={r.reportId} className="flex items-start gap-2.5">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        isConfirmed ? 'bg-emerald-50' : 'bg-amber-50'
                      }`}>
                        {isConfirmed
                          ? <CheckCircle size={12} className="text-emerald-600" />
                          : <Upload size={12} className="text-amber-600" />
                        }
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-dark leading-relaxed line-clamp-2">
                          {isConfirmed
                            ? `Đã xác nhận "${title}"`
                            : `${name} nộp "${title}"`
                          }
                        </p>
                        <p className="text-[11px] text-muted mt-0.5">
                          {timeAgo(r.generatedAt || r.createdAt || '')}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboardPage;
