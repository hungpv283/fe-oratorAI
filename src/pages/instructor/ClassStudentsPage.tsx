import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Search, Users, FileText } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Avatar from '@/components/ui/Avatar';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/shared/EmptyState';
import classApi from '@/services/api/classApi';
import type { User } from '@/types/user.types';

const InstructorClassStudentsPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const navigate = useNavigate();
  const cId = Number(classId);
  const [search, setSearch] = useState('');

  const { data: clsData } = useQuery({
    queryKey: ['class', cId],
    queryFn: () => classApi.getClassById(cId),
    enabled: !!cId,
  });

  const { data: studentsData, isLoading } = useQuery({
    queryKey: ['class-students', cId],
    queryFn: () => classApi.getClassStudents(cId),
    enabled: !!cId,
  });

  const cls = clsData?.data?.class as any | undefined;
  const students: User[] = Array.isArray(studentsData?.data?.data)
    ? (studentsData.data.data as User[])
    : [];

  const filtered = students.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.fullName?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.username?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 page-enter">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-brand text-sm font-medium hover:underline"
      >
        <ArrowLeft size={16} /> Quay lại lớp học
      </button>

      {/* Header */}
      <div>
        <p className="text-xs uppercase tracking-wide text-muted font-semibold mb-0.5">
          {cls?.classCode}
        </p>
        <h1 className="text-2xl font-bold text-dark">
          Sinh viên ({students.length})
        </h1>
        <p className="text-muted text-sm mt-1">
          {cls?.course?.courseName || ''} — Danh sách sinh viên đã đăng ký
        </p>
      </div>

      {/* Search */}
      <Input
        placeholder="Tìm theo tên, email..."
        leftIcon={<Search size={16} />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        containerClassName="max-w-sm"
        id="students-search"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <Users size={16} className="text-blue-600" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted font-semibold">Tổng</p>
              <p className="font-bold text-dark text-lg">{students.length}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
              <Users size={16} className="text-purple-600" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted font-semibold">Tối đa</p>
              <p className="font-bold text-dark text-lg">{cls?.maxStudents || '—'}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
              <FileText size={16} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted font-semibold">Tìm thấy</p>
              <p className="font-bold text-dark text-lg">{filtered.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Student list */}
      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={search ? 'Không tìm thấy sinh viên' : 'Chưa có sinh viên'}
          description={search ? 'Thử từ khoá khác' : 'Sinh viên sẽ xuất hiện khi đăng ký vào lớp'}
          icon={<Users size={24} />}
        />
      ) : (
        <Card padding="none">
          <div className="divide-y divide-gray-50">
            {filtered.map((s, idx) => (
              <div
                key={s.userId}
                className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <span className="text-xs text-muted w-6 text-right shrink-0">{idx + 1}</span>
                <Avatar name={s.fullName || s.firstName} src={s.avatar} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-dark">
                    {s.fullName || `${s.firstName || ''} ${s.lastName || ''}`.trim()}
                  </p>
                  <p className="text-xs text-muted mt-0.5">{s.email}</p>
                </div>
                <div className="shrink-0">
                  <span className="text-xs text-muted bg-gray-100 px-2 py-1 rounded-full">
                    @{s.username}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default InstructorClassStudentsPage;
