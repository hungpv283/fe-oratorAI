import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Users, BookOpen, Presentation, FileText, Award,
  TrendingUp, Clock, CheckCircle, XCircle, Layers,
  ArrowRight, GraduationCap, Shield
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import Spinner from '@/components/ui/Spinner';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import adminApi from '@/services/api/adminApi';
import type {
  AdminDashboardData, ChartDataPoint, PieSlice, ScoreRange,
  TopClass, TopInstructor, RecentUser, RecentPresentation
} from '@/services/api/adminApi';
import { format } from 'date-fns';

// ─── Mini bar chart ───────────────────────────────────────────────────────────
const MiniBarChart: React.FC<{
  data: ChartDataPoint[];
  valueKey: 'presentations' | 'reports';
  color: string;
}> = ({ data, valueKey, color }) => {
  const values = data.map((d) => (d[valueKey] as number) || 0);
  const max = Math.max(...values, 1);
  const recent = data.slice(-14); // show last 14 days

  return (
    <div className="flex items-end gap-0.5 h-16 mt-3">
      {recent.map((d, i) => {
        const val = (d[valueKey] as number) || 0;
        const pct = Math.max((val / max) * 100, val > 0 ? 8 : 2);
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
            <div
              className={`w-full rounded-sm transition-all ${color}`}
              style={{ height: `${pct}%` }}
            />
            {val > 0 && (
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:flex bg-dark text-white text-xs rounded px-1.5 py-0.5 whitespace-nowrap z-10">
                {d.label}: {val}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ─── Horizontal bar (for score distribution) ──────────────────────────────────
const HorizBar: React.FC<{ label: string; count: number; max: number; color: string }> = ({
  label, count, max, color
}) => {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted">{label}</span>
        <span className="font-semibold text-dark">{count}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

// ─── Pie legend ───────────────────────────────────────────────────────────────
const PIE_COLORS = ['bg-brand', 'bg-purple-500', 'bg-green-500', 'bg-amber-400', 'bg-rose-500', 'bg-cyan-500'];

const PieLegend: React.FC<{ slices: PieSlice[] }> = ({ slices }) => {
  const total = slices.reduce((s, d) => s + d.count, 0);
  return (
    <div className="space-y-2 mt-3">
      {slices.map((s, i) => {
        const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
        return (
          <div key={s.key} className="flex items-center gap-2.5">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${PIE_COLORS[i % PIE_COLORS.length]}`} />
            <span className="text-sm text-dark flex-1">{s.label}</span>
            <span className="text-xs font-semibold text-muted">{s.count}</span>
            <span className="text-xs text-muted w-8 text-right">{pct}%</span>
          </div>
        );
      })}
    </div>
  );
};

// ─── Stat card ────────────────────────────────────────────────────────────────
const StatCard: React.FC<{
  label: string; value: string | number; sub?: string;
  icon: React.ReactNode; color: string; trend?: string;
}> = ({ label, value, sub, icon, color, trend }) => (
  <Card>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-muted uppercase tracking-wider">{label}</p>
        <p className="text-3xl font-bold text-dark mt-1 leading-none">{value}</p>
        {sub && <p className="text-xs text-muted mt-1.5">{sub}</p>}
        {trend && <p className="text-xs text-green-600 mt-1.5 font-medium">{trend}</p>}
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        {icon}
      </div>
    </div>
  </Card>
);

// ─── Report status badge ──────────────────────────────────────────────────────
const ReportStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, JSX.Element> = {
    confirmed: <Badge variant="success">Confirmed</Badge>,
    completed: <Badge variant="info">Completed</Badge>,
    generating: <Badge variant="warning">Processing</Badge>,
    rejected: <Badge variant="danger">Rejected</Badge>,
    pending: <Badge variant="default">Pending</Badge>,
  };
  return map[status] || <Badge variant="default">{status}</Badge>;
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const AdminDashboardPage: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard(),
    refetchInterval: 60000,
  });

  const d = data?.data?.data as AdminDashboardData | undefined;

  if (isLoading) return (
    <div className="flex justify-center py-24">
      <Spinner size="lg" label="Loading dashboard..." />
    </div>
  );

  if (error || !d) return (
    <div className="text-center py-24 text-muted">
      <p className="text-base font-medium">Failed to load dashboard</p>
      <p className="text-sm mt-1">Please check your connection and try again.</p>
    </div>
  );

  const { stats, charts, topClasses, topInstructors, recentUsers, recentPresentations } = d;
  const scoreMax = Math.max(...(charts.scoreDistribution?.map((s) => s.count) || [1]), 1);

  return (
    <div className="space-y-6 page-enter">
      {/* ── Header ── */}
      <div>
        <h1 className="text-2xl font-bold text-dark">Admin Dashboard</h1>
        <p className="text-sm text-muted mt-0.5">System overview — real-time metrics</p>
      </div>

      {/* ── Stat cards row 1 ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Users"
          value={stats.users.total}
          sub={`${stats.users.students} students · ${stats.users.instructors} instructors`}
          trend={`+${stats.users.newThisWeek} this week`}
          icon={<Users size={20} className="text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          label="Presentations"
          value={stats.presentations.total}
          sub={`${stats.presentations.thisWeek} this week · ${stats.presentations.today} today`}
          icon={<Presentation size={20} className="text-purple-600" />}
          color="bg-purple-50"
        />
        <StatCard
          label="AI Reports"
          value={stats.reports.total}
          sub={`${stats.reports.confirmed} confirmed · ${stats.reports.pending} pending`}
          icon={<FileText size={20} className="text-amber-600" />}
          color="bg-amber-50"
        />
        <StatCard
          label="Avg Score"
          value={`${(stats.avgScore * 10).toFixed(1)}/10`}
          sub="Across all evaluated presentations"
          icon={<Award size={20} className="text-green-600" />}
          color="bg-green-50"
        />
      </div>

      {/* ── Stat cards row 2 ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Courses"
          value={stats.courses.total}
          sub={`${stats.courses.classes} classes · ${stats.courses.active} active`}
          icon={<BookOpen size={20} className="text-cyan-600" />}
          color="bg-cyan-50"
        />
        <StatCard
          label="Enrollments"
          value={stats.courses.enrollments}
          sub="Total student enrollments"
          icon={<GraduationCap size={20} className="text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          label="Groups"
          value={stats.groups.total}
          sub={`${stats.groups.finalized} finalized`}
          icon={<Layers size={20} className="text-rose-600" />}
          color="bg-rose-50"
        />
        <StatCard
          label="Job Queue"
          value={stats.jobs.pending + stats.jobs.processing}
          sub={`${stats.jobs.pending} pending · ${stats.jobs.processing} processing`}
          icon={<Clock size={20} className="text-orange-600" />}
          color="bg-orange-50"
        />
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Presentations per day */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Presentations per Day</CardTitle>
            <span className="text-xs text-muted">Last 14 days</span>
          </CardHeader>
          <MiniBarChart data={charts.presentationsPerDay} valueKey="presentations" color="bg-brand" />
          <div className="flex justify-between mt-1">
            <span className="text-xs text-muted">
              {charts.presentationsPerDay.slice(-14)[0]?.label}
            </span>
            <span className="text-xs text-muted">
              {charts.presentationsPerDay[charts.presentationsPerDay.length - 1]?.label}
            </span>
          </div>
        </Card>

        {/* Users by role */}
        <Card>
          <CardHeader>
            <CardTitle>Users by Role</CardTitle>
          </CardHeader>
          <PieLegend slices={charts.usersByRole} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Reports per day */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>AI Reports per Day</CardTitle>
            <span className="text-xs text-muted">Last 14 days</span>
          </CardHeader>
          <MiniBarChart data={charts.reportsPerDay} valueKey="reports" color="bg-amber-400" />
          <div className="flex justify-between mt-1">
            <span className="text-xs text-muted">{charts.reportsPerDay[0]?.label}</span>
            <span className="text-xs text-muted">{charts.reportsPerDay[charts.reportsPerDay.length - 1]?.label}</span>
          </div>
        </Card>

        {/* Report status */}
        <Card>
          <CardHeader>
            <CardTitle>Report Status</CardTitle>
          </CardHeader>
          <PieLegend slices={charts.reportStatus} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Score distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Score Distribution</CardTitle>
            <span className="text-xs text-muted">(0–10 scale)</span>
          </CardHeader>
          <div className="space-y-3 mt-2">
            {charts.scoreDistribution.map((s, i) => (
              <HorizBar
                key={s.key}
                label={s.range}
                count={s.count}
                max={scoreMax}
                color={['bg-red-400', 'bg-amber-400', 'bg-blue-500', 'bg-green-500'][i] || 'bg-brand'}
              />
            ))}
          </div>
        </Card>

        {/* Presentations by status */}
        <Card>
          <CardHeader>
            <CardTitle>Presentations by Status</CardTitle>
          </CardHeader>
          <PieLegend slices={charts.presentationsByStatus} />
          {charts.jobQueue && charts.jobQueue.length > 0 && (
            <>
              <div className="border-t border-gray-100 mt-4 pt-4">
                <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Job Queue</p>
                <PieLegend slices={charts.jobQueue} />
              </div>
            </>
          )}
        </Card>

        {/* Top Classes */}
        <Card>
          <CardHeader>
            <CardTitle>Top Classes</CardTitle>
            <Link to="/admin/classes" className="text-xs text-brand hover:underline">View all</Link>
          </CardHeader>
          <div className="space-y-2 mt-1">
            {topClasses.map((cls, i) => (
              <div key={cls.classId} className="flex items-center gap-3">
                <span className="text-xs font-bold text-muted w-4">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark truncate">{cls.courseName}</p>
                  <p className="text-xs text-muted font-mono">{cls.classCode}</p>
                </div>
                <Badge variant="info">{cls.enrollmentCount} students</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Bottom lists ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Users */}
        <Card padding="none">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-dark">Recent Users</h2>
            <Link to="/admin/users" className="text-xs text-brand hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <ul className="divide-y divide-gray-50">
            {recentUsers.map((u) => (
              <li key={u.userId} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={u.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark truncate">{u.name}</p>
                  <p className="text-xs text-muted truncate">{u.email}</p>
                </div>
                <Badge variant={u.role === 'Admin' ? 'danger' : u.role === 'Instructor' ? 'purple' : 'info'}>
                  {u.role}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        {/* Recent Presentations */}
        <Card padding="none" className="lg:col-span-2">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-dark">Recent Presentations</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted">Title</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted">Student</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted">Score</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted">Status</th>
                  <th className="text-right px-5 py-2.5 text-xs font-semibold text-muted">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentPresentations.map((p) => {
                  const score = parseFloat(p.score);
                  const score10 = (score * 10).toFixed(1);
                  return (
                    <tr key={p.presentationId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 font-medium text-dark max-w-[200px] truncate">{p.title}</td>
                      <td className="px-4 py-3 text-muted">{p.studentName}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-semibold ${score >= 0.6 ? 'text-green-600' : score >= 0.4 ? 'text-amber-600' : 'text-red-500'}`}>
                          {score10}/10
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <ReportStatusBadge status={p.reportStatus} />
                      </td>
                      <td className="px-5 py-3 text-right text-muted text-xs">
                        {format(new Date(p.createdAt), 'dd/MM/yyyy')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Top Instructors */}
      <Card>
        <CardHeader>
          <CardTitle>Top Instructors</CardTitle>
          <Link to="/admin/users" className="text-xs text-brand hover:underline">View all</Link>
        </CardHeader>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2">
          {topInstructors.map((ins) => (
            <div key={ins.userId} className="flex items-center gap-3 p-3 rounded-xl bg-surface">
              <Avatar name={ins.name} size="sm" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-dark truncate">{ins.name}</p>
                <p className="text-xs text-muted">{ins.classCount} classes</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboardPage;
