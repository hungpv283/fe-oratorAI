import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import DataTable from '@/components/shared/DataTable';
import type { Column } from '@/components/shared/DataTable';
import { ClassStatusBadge } from '@/components/shared/StatusBadge';
import classApi from '@/services/api/classApi';
import type { Class } from '@/types/class.types';
import { Link } from 'react-router-dom';

const AdminClassesPage: React.FC = () => {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-classes'],
    queryFn: () => classApi.getAllClasses(),
  });

  const rawData = data?.data?.data;
  const classes: Class[] = Array.isArray(rawData) ? rawData : [];
  const filtered = classes.filter((c) =>
    !search ||
    c.classCode.toLowerCase().includes(search.toLowerCase()) ||
    c.course?.courseName?.toLowerCase().includes(search.toLowerCase())
  );

  const columns: Column<Class>[] = [
    {
      key: 'class',
      header: 'Class',
      render: (row) => (
        <div>
          <p className="font-medium text-dark">{row.course?.courseName || `Class ${row.classCode}`}</p>
          <p className="text-xs text-muted font-mono">{row.classCode}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <ClassStatusBadge status={row.status} />,
    },
    {
      key: 'students',
      header: 'Students',
      render: (row) => (
        <span className="text-sm text-muted">
          {row._count?.enrollments ?? '—'}{row.maxStudents ? `/${row.maxStudents}` : ''}
        </span>
      ),
    },
    {
      key: 'upload',
      header: 'Uploads',
      render: (row) => (
        <span className={`text-xs font-medium ${row.isUploadEnabled ? 'text-green-600' : 'text-muted'}`}>
          {row.isUploadEnabled ? '✓ Enabled' : 'Disabled'}
        </span>
      ),
    },
    {
      key: 'dates',
      header: 'Period',
      render: (row) => (
        <span className="text-xs text-muted">
          {row.startDate ? new Date(row.startDate).toLocaleDateString() : '—'}
          {row.endDate ? ` → ${new Date(row.endDate).toLocaleDateString()}` : ''}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <Link to={`/instructor/classes/${row.classId}`} className="text-brand text-xs hover:underline">
          Manage →
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="Classes"
        description={`${classes.length} total classes across all courses`}
      />

      <Input
        placeholder="Search classes..."
        leftIcon={<Search size={16} />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        containerClassName="max-w-sm"
        id="class-search"
      />

      <Card padding="none">
        <DataTable<Class>
          columns={columns}
          data={filtered}
          keyExtractor={(c) => c.classId}
          loading={isLoading}
          emptyTitle="No classes found"
          emptyDescription="Classes are created under courses"
        />
      </Card>
    </div>
  );
};

export default AdminClassesPage;
