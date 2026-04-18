import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter, Presentation as PresentationIcon, ArrowRight } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { PresentationStatusBadge } from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import Spinner from '@/components/ui/Spinner';
import DataTable from '@/components/shared/DataTable';
import presentationApi from '@/services/api/presentationApi';
import type { Presentation } from '@/types/presentation.types';
import { format } from 'date-fns';

const StudentPresentationsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['my-presentations'],
    queryFn: () => presentationApi.getAllPresentations(),
  });

  const presentations = (data?.data?.data || []) as Presentation[];

  const filtered = presentations.filter((p) => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="My Presentations"
        description="All your uploaded presentations and their analysis status"
        actions={
          <Link to="/student/presentations/new">
            <Button icon={<Plus size={16} />}>New Presentation</Button>
          </Link>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search presentations..."
          leftIcon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          containerClassName="flex-1"
          id="presentation-search"
        />
        <select
          className="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-dark outline-none focus:ring-2 focus:ring-brand"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="submitted">Submitted</option>
          <option value="processing">Processing</option>
          <option value="done">Done</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Table */}
      <Card padding="none">
        <DataTable<Presentation>
          columns={[
            {
              key: 'title',
              header: 'Presentation',
              render: (row) => (
                <div>
                  <p className="font-medium text-dark">{row.title}</p>
                  <p className="text-xs text-muted mt-0.5">{row.topic?.topicName || `Topic #${row.topicId}`}</p>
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
              header: 'Approved',
              render: (row) => (
                <span className={`text-xs font-medium ${row.instructorApproved ? 'text-green-600' : 'text-muted'}`}>
                  {row.instructorApproved ? 'Yes' : 'No'}
                </span>
              ),
            },
            {
              key: 'createdAt',
              header: 'Created',
              render: (row) =>
                row.createdAt
                  ? format(new Date(row.createdAt), 'MMM d, yyyy')
                  : '—',
            },
            {
              key: 'actions',
              header: '',
              render: (row) => (
                <Link
                  to={`/student/presentations/${row.presentationId}`}
                  className="inline-flex items-center gap-1 text-brand text-sm hover:underline"
                >
                  View <ArrowRight size={14} />
                </Link>
              ),
            },
          ]}
          data={filtered}
          keyExtractor={(p) => p.presentationId}
          loading={isLoading}
          emptyTitle="No presentations found"
          emptyDescription="Upload your first presentation to get AI-powered feedback"
          emptyAction={
            <Link to="/student/presentations/new">
              <Button icon={<Plus size={16} />} size="sm">New Presentation</Button>
            </Link>
          }
        />
      </Card>
    </div>
  );
};

export default StudentPresentationsPage;
