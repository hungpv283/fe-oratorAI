import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Trash2, UserCheck, UserX } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import DataTable from '@/components/shared/DataTable';
import type { Column } from '@/components/shared/DataTable';
import { UserStatusBadge } from '@/components/shared/StatusBadge';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import userApi from '@/services/api/userApi';
import toast from 'react-hot-toast';
import type { User } from '@/types/user.types';
import Badge from '@/components/ui/Badge';

const AdminUsersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => userApi.getAllUsers({ search }),
  });

  const rawData = data?.data?.data;
  const users: User[] = Array.isArray(rawData) ? rawData : [];

  const deleteMutation = useMutation({
    mutationFn: (userId: number) => userApi.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setDeleteTarget(null);
      toast.success('User deleted');
    },
    onError: () => toast.error('Failed to delete user'),
  });

  const columns: Column<User>[] = [
    {
      key: 'user',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.fullName} src={row.avatar} size="sm" />
          <div>
            <p className="text-sm font-medium text-dark">{row.fullName}</p>
            <p className="text-xs text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'username',
      header: 'Username',
      render: (row) => <code className="text-xs text-muted">{row.username}</code>,
    },
    {
      key: 'roles',
      header: 'Role',
      render: (row) => (
        <div className="flex gap-1 flex-wrap">
          {(row.roles || []).map((r) => (
            <Badge key={r} variant={r.toLowerCase() === 'admin' ? 'danger' : r.toLowerCase() === 'instructor' ? 'purple' : 'info'}>
              {r}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => <UserStatusBadge isActive={row.isActive} />,
    },
    {
      key: 'isEmailVerified',
      header: 'Email',
      render: (row) => (
        <span className={`text-xs font-medium ${row.isEmailVerified ? 'text-green-600' : 'text-muted'}`}>
          {row.isEmailVerified ? '✓ Verified' : 'Unverified'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <Button
          size="sm"
          variant="ghost"
          icon={<Trash2 size={14} />}
          className="text-red-500 hover:bg-red-50"
          onClick={(e) => { e.stopPropagation(); setDeleteTarget(row); }}
        >
          Delete
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="Users"
        description={`${users.length} total users in the system`}
      />

      <div className="flex gap-3">
        <Input
          placeholder="Search users..."
          leftIcon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          containerClassName="flex-1"
          id="admin-user-search"
        />
      </div>

      <Card padding="none">
        <DataTable<User>
          columns={columns}
          data={users}
          keyExtractor={(u) => u.userId}
          loading={isLoading}
          emptyTitle="No users found"
          emptyDescription="No users match your search criteria"
        />
      </Card>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.userId)}
        title={`Delete ${deleteTarget?.fullName}?`}
        description="This will permanently delete the user and all their data. This cannot be undone."
        confirmLabel="Delete User"
        loading={deleteMutation.isPending}
      />
    </div>
  );
};

export default AdminUsersPage;
