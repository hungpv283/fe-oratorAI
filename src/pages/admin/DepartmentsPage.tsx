import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import DataTable from '@/components/shared/DataTable';
import type { Column } from '@/components/shared/DataTable';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import departmentApi from '@/services/api/departmentApi';
import toast from 'react-hot-toast';
import type { Department } from '@/types/user.types';
import Badge from '@/components/ui/Badge';

const AdminDepartmentsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Department | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [form, setForm] = useState({ departmentName: '', departmentCode: '', description: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentApi.getAllDepartments(),
  });

  const rawData = data?.data?.data;
  const departments: Department[] = Array.isArray(rawData) ? rawData : [];
  const filtered = departments.filter((d) =>
    !search || d.departmentName.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditTarget(null);
    setForm({ departmentName: '', departmentCode: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditTarget(dept);
    setForm({ departmentName: dept.departmentName, departmentCode: dept.departmentCode || '', description: dept.description || '' });
    setModalOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: () => departmentApi.createDepartment(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setModalOpen(false);
      toast.success('Department created');
    },
    onError: () => toast.error('Failed to create department'),
  });

  const updateMutation = useMutation({
    mutationFn: () => departmentApi.updateDepartment(editTarget!.departmentId, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setModalOpen(false);
      toast.success('Department updated');
    },
    onError: () => toast.error('Failed to update department'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => departmentApi.deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setDeleteTarget(null);
      toast.success('Department deleted');
    },
    onError: () => toast.error('Failed to delete'),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => departmentApi.toggleDepartmentStatus(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['departments'] }),
  });

  const columns: Column<Department>[] = [
    {
      key: 'departmentName',
      header: 'Department',
      render: (row) => (
        <div>
          <p className="font-medium text-dark">{row.departmentName}</p>
          {row.departmentCode && <p className="text-xs text-muted font-mono">{row.departmentCode}</p>}
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (row) => <span className="text-sm text-muted line-clamp-1">{row.description || '—'}</span>,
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
        title="Departments"
        description="Manage academic departments"
        actions={<Button icon={<Plus size={16} />} onClick={openCreate}>Add Department</Button>}
      />

      <Input
        placeholder="Search departments..."
        leftIcon={<Search size={16} />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        containerClassName="max-w-xs"
        id="dept-search"
      />

      <Card padding="none">
        <DataTable<Department>
          columns={columns}
          data={filtered}
          keyExtractor={(d) => d.departmentId}
          loading={isLoading}
          emptyTitle="No departments"
          emptyDescription="Add your first department to get started"
          emptyAction={<Button icon={<Plus size={16} />} size="sm" onClick={openCreate}>Add Department</Button>}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit Department' : 'Add Department'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button
              onClick={() => editTarget ? updateMutation.mutate() : createMutation.mutate()}
              loading={createMutation.isPending || updateMutation.isPending}
              disabled={!form.departmentName.trim()}
            >
              {editTarget ? 'Save Changes' : 'Create'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Department Name"
            placeholder="e.g., Faculty of Engineering"
            value={form.departmentName}
            onChange={(e) => setForm((f) => ({ ...f, departmentName: e.target.value }))}
            id="dept-name"
            required
          />
          <Input
            label="Department Code"
            placeholder="e.g., ENG"
            value={form.departmentCode}
            onChange={(e) => setForm((f) => ({ ...f, departmentCode: e.target.value }))}
            id="dept-code"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-dark">Description</label>
            <textarea
              className="w-full min-h-20 p-3 rounded-lg border border-gray-200 text-sm text-dark resize-none outline-none focus:ring-2 focus:ring-brand"
              placeholder="Brief description..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.departmentId)}
        title={`Delete "${deleteTarget?.departmentName}"?`}
        description="This action cannot be undone."
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
};

export default AdminDepartmentsPage;
