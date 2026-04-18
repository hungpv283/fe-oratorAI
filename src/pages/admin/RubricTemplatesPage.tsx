import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import DataTable from '@/components/shared/DataTable';
import type { Column } from '@/components/shared/DataTable';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import rubricApi from '@/services/api/rubricApi';
import toast from 'react-hot-toast';
import type { RubricTemplate } from '@/types/presentation.types';
import Badge from '@/components/ui/Badge';

const AdminRubricTemplatesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RubricTemplate | null>(null);
  const [form, setForm] = useState({ templateName: '', description: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['rubric-templates-admin'],
    queryFn: () => rubricApi.getAllTemplatesAdmin(),
  });

  // getAllTemplatesAdmin → { data: { templates: [], pagination: {} } }
  const responseData = data?.data?.data as { templates?: RubricTemplate[] } | RubricTemplate[] | undefined;
  const templates: RubricTemplate[] = Array.isArray(responseData)
    ? responseData
    : (responseData as { templates?: RubricTemplate[] })?.templates ?? [];

  const createMutation = useMutation({
    mutationFn: () => rubricApi.createTemplate({ templateName: form.templateName, description: form.description }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rubric-templates-admin'] });
      setModalOpen(false);
      setForm({ templateName: '', description: '' });
      toast.success('Template created');
    },
    onError: () => toast.error('Failed to create template'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => rubricApi.deleteTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rubric-templates-admin'] });
      setDeleteTarget(null);
      toast.success('Template deleted');
    },
    onError: () => toast.error('Failed to delete'),
  });

  const columns: Column<RubricTemplate>[] = [
    {
      key: 'templateName',
      header: 'Template',
      render: (row) => (
        <div>
          <p className="font-medium text-dark">{row.templateName}</p>
          {row.description && <p className="text-xs text-muted mt-0.5 line-clamp-1">{row.description}</p>}
        </div>
      ),
    },
    {
      key: 'criteria',
      header: 'Criteria',
      render: (row) => (
        <span className="text-sm text-muted">{row.criteria?.length ?? 0} criteria</span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'default'} dot>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (row) => (
        <Button
          size="sm"
          variant="ghost"
          icon={<Trash2 size={13} />}
          className="text-red-500 hover:bg-red-50"
          onClick={() => setDeleteTarget(row)}
        >
          Delete
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="Rubric Templates"
        description="Create and manage AI scoring rubric templates"
        actions={<Button icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>New Template</Button>}
      />

      <Card padding="none">
        <DataTable<RubricTemplate>
          columns={columns}
          data={templates}
          keyExtractor={(t) => t.templateId}
          loading={isLoading}
          emptyTitle="No rubric templates"
          emptyDescription="Create rubric templates to define scoring criteria for AI analysis"
          emptyAction={<Button icon={<Plus size={16} />} size="sm" onClick={() => setModalOpen(true)}>New Template</Button>}
        />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Rubric Template"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate()} loading={createMutation.isPending} disabled={!form.templateName.trim()}>
              Create
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Template Name"
            placeholder="e.g., Standard Presentation Rubric"
            value={form.templateName}
            onChange={(e) => setForm((f) => ({ ...f, templateName: e.target.value }))}
            id="rubric-name"
            required
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-dark">Description</label>
            <textarea
              className="w-full min-h-20 p-3 rounded-lg border border-gray-200 text-sm resize-none outline-none focus:ring-2 focus:ring-brand"
              placeholder="Describe this rubric template..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.templateId)}
        title={`Delete "${deleteTarget?.templateName}"?`}
        description="All associated criteria will also be removed."
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
};

export default AdminRubricTemplatesPage;
