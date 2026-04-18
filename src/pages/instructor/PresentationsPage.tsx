import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import { PresentationStatusBadge, ApprovalBadge } from '@/components/shared/StatusBadge';
import DataTable from '@/components/shared/DataTable';
import type { Column } from '@/components/shared/DataTable';
import instructorApi from '@/services/api/instructorApi';
import type { Presentation } from '@/types/presentation.types';
import { format } from 'date-fns';

const InstructorPresentationsPage: React.FC = () => {
  const [search, setSearch] = React.useState('');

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
  const all = [...pendingList, ...approvedList];

  const filtered = all.filter((p) =>
    !search || p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.student?.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const columns: Column<Presentation>[] = [
    {
      key: 'title',
      header: 'Presentation',
      render: (row) => (
        <div>
          <p className="font-medium text-dark">{row.title}</p>
          <p className="text-xs text-muted mt-0.5">{row.student?.fullName || `Student #${row.studentId}`}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <PresentationStatusBadge status={row.status} />,
    },
    {
      key: 'instructorApproved',
      header: 'Approval',
      render: (row) => <ApprovalBadge approved={row.instructorApproved} />,
    },
    {
      key: 'submissionDate',
      header: 'Submitted',
      render: (row) => row.submissionDate ? format(new Date(row.submissionDate), 'MMM d, yyyy') : '—',
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <Link to={`/instructor/presentations/${row.presentationId}`} className="text-brand text-sm hover:underline">
          Review →
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="All Presentations"
        description="Review and manage student presentations"
      />

      <div className="flex gap-3">
        <Input
          placeholder="Search by title or student..."
          leftIcon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          containerClassName="flex-1"
          id="instructor-pres-search"
        />
      </div>

      <Card padding="none">
        <DataTable<Presentation>
          columns={columns}
          data={filtered}
          keyExtractor={(p) => p.presentationId}
          loading={pendingLoading || approvedLoading}
          emptyTitle="No presentations"
          emptyDescription="Student presentations will appear here once submitted"
        />
      </Card>
    </div>
  );
};

export default InstructorPresentationsPage;
