import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import DataTable from '@/components/shared/DataTable';
import type { Column } from '@/components/shared/DataTable';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import courseApi from '@/services/api/courseApi';
import departmentApi from '@/services/api/departmentApi';
import toast from 'react-hot-toast';
import type { Course } from '@/types/course.types';
import Badge from '@/components/ui/Badge';

const AdminCoursesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Course | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [form, setForm] = useState({
    courseCode: '', courseName: '', departmentId: '', majorCode: '',
    description: '', semester: '', academicYear: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: () => courseApi.getAllCourses(),
  });

  const { data: deptData } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentApi.getAllDepartments(),
  });

  const rawData = data?.data?.data;
  const courses: Course[] = Array.isArray(rawData) ? rawData : [];
  const departments = (deptData?.data?.data || []);
  const filtered = courses.filter((c) =>
    !search || c.courseName.toLowerCase().includes(search.toLowerCase()) || c.courseCode.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditTarget(null);
    setForm({ courseCode: '', courseName: '', departmentId: '', majorCode: '', description: '', semester: '', academicYear: '' });
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditTarget(course);
    setForm({
      courseCode: course.courseCode,
      courseName: course.courseName,
      departmentId: String(course.departmentId || ''),
      majorCode: course.majorCode || '',
      description: course.description || '',
      semester: course.semester || '',
      academicYear: String(course.academicYear || ''),
    });
    setModalOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: () => courseApi.createCourse({
      courseCode: form.courseCode,
      courseName: form.courseName,
      departmentId: form.departmentId ? Number(form.departmentId) : undefined,
      majorCode: form.majorCode || undefined,
      description: form.description || undefined,
      semester: form.semester || undefined,
      academicYear: form.academicYear ? Number(form.academicYear) : undefined,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      setModalOpen(false);
      toast.success('Course created');
    },
    onError: () => toast.error('Failed to create course'),
  });

  const updateMutation = useMutation({
    mutationFn: () => courseApi.updateCourse(editTarget!.courseId, {
      courseName: form.courseName,
      departmentId: form.departmentId ? Number(form.departmentId) : undefined,
      majorCode: form.majorCode || undefined,
      description: form.description || undefined,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      setModalOpen(false);
      toast.success('Course updated');
    },
    onError: () => toast.error('Failed to update'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => courseApi.deleteCourse(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      setDeleteTarget(null);
      toast.success('Course deleted');
    },
    onError: () => toast.error('Failed to delete'),
  });

  const columns: Column<Course>[] = [
    {
      key: 'course',
      header: 'Course',
      render: (row) => (
        <div>
          <p className="font-medium text-dark">{row.courseName}</p>
          <p className="text-xs text-muted font-mono">{row.courseCode}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => <span className="text-sm text-muted">{row.department?.departmentName || '—'}</span>,
    },
    {
      key: 'semester',
      header: 'Semester',
      render: (row) => <span className="text-sm text-muted">{row.semester || '—'}</span>,
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => <Badge variant={row.isActive ? 'success' : 'default'} dot>{row.isActive ? 'Active' : 'Inactive'}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (row) => (
        <div className="flex items-center gap-2 justify-end">
          <Button size="sm" variant="ghost" icon={<Pencil size={13} />} onClick={() => openEdit(row)}>Edit</Button>
          <Button size="sm" variant="ghost" icon={<Trash2 size={13} />} className="text-red-500 hover:bg-red-50" onClick={() => setDeleteTarget(row)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="Courses"
        description={`${courses.length} total courses`}
        actions={<Button icon={<Plus size={16} />} onClick={openCreate}>New Course</Button>}
      />

      <Input
        placeholder="Search courses..."
        leftIcon={<Search size={16} />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        containerClassName="max-w-sm"
        id="course-search"
      />

      <Card padding="none">
        <DataTable<Course>
          columns={columns}
          data={filtered}
          keyExtractor={(c) => c.courseId}
          loading={isLoading}
          emptyTitle="No courses"
          emptyDescription="Create your first course to get started"
          emptyAction={<Button icon={<Plus size={16} />} size="sm" onClick={openCreate}>New Course</Button>}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit Course' : 'New Course'}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button
              onClick={() => editTarget ? updateMutation.mutate() : createMutation.mutate()}
              loading={createMutation.isPending || updateMutation.isPending}
              disabled={!form.courseCode.trim() || !form.courseName.trim()}
            >
              {editTarget ? 'Save Changes' : 'Create Course'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Course Code"
              placeholder="e.g., CS101"
              value={form.courseCode}
              onChange={(e) => setForm((f) => ({ ...f, courseCode: e.target.value }))}
              disabled={!!editTarget}
              id="course-code"
              required
            />
            <Input
              label="Major Code"
              placeholder="e.g., CS"
              value={form.majorCode}
              onChange={(e) => setForm((f) => ({ ...f, majorCode: e.target.value }))}
              id="course-major"
            />
          </div>
          <Input
            label="Course Name"
            placeholder="e.g., Introduction to Computer Science"
            value={form.courseName}
            onChange={(e) => setForm((f) => ({ ...f, courseName: e.target.value }))}
            id="course-name"
            required
          />
          <Select
            label="Department"
            placeholder="Select department"
            options={(departments as { departmentId: number; departmentName: string }[]).map((d) => ({ value: d.departmentId, label: d.departmentName }))}
            value={form.departmentId}
            onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value }))}
            id="course-dept"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Semester"
              placeholder="e.g., HK1 2024"
              value={form.semester}
              onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))}
              id="course-semester"
            />
            <Input
              label="Academic Year"
              type="number"
              placeholder="e.g., 2024"
              value={form.academicYear}
              onChange={(e) => setForm((f) => ({ ...f, academicYear: e.target.value }))}
              id="course-year"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-dark">Description</label>
            <textarea
              className="w-full min-h-20 p-3 rounded-lg border border-gray-200 text-sm resize-none outline-none focus:ring-2 focus:ring-brand"
              placeholder="Course description..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.courseId)}
        title={`Delete "${deleteTarget?.courseName}"?`}
        description="All associated classes will also be affected."
        confirmLabel="Delete Course"
        loading={deleteMutation.isPending}
      />
    </div>
  );
};

export default AdminCoursesPage;
