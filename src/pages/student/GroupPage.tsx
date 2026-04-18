import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Plus, Crown, UserMinus } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import EmptyState from '@/components/shared/EmptyState';
import Spinner from '@/components/ui/Spinner';
import groupApi from '@/services/api/groupApi';
import enrollmentApi from '@/services/api/enrollmentApi';
import toast from 'react-hot-toast';
import type { Group, GroupMember } from '@/types/class.types';
import type { Class } from '@/types/class.types';

const StudentGroupPage: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: myGroups, isLoading } = useQuery({
    queryKey: ['my-groups'],
    queryFn: () => groupApi.getMyGroups(),
  });

  const groups = (myGroups?.data?.data || []) as Group[];

  const leaveGroupMutation = useMutation({
    mutationFn: (groupId: number) => groupApi.leaveGroup(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-groups'] });
      toast.success('Left group successfully');
    },
    onError: () => toast.error('Failed to leave group'),
  });

  return (
    <div className="space-y-6 page-enter">
      <PageHeader
        title="My Groups"
        description="Groups you are a member of"
      />

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : groups.length === 0 ? (
        <EmptyState
          title="No groups yet"
          description="Join or create a group from your class page"
          icon={<Users size={24} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group) => (
            <Card key={group.groupId}>
              <CardHeader>
                <CardTitle>{group.groupName}</CardTitle>
                <span className="text-xs text-muted font-mono">{group.groupCode}</span>
              </CardHeader>

              {group.topic && (
                <div className="mb-4 p-3 bg-brand-50 rounded-lg">
                  <p className="text-xs font-semibold text-brand">Selected Topic</p>
                  <p className="text-sm text-dark mt-0.5">{group.topic.topicName}</p>
                </div>
              )}

              <div className="space-y-2">
                {(group.members || []).map((member: GroupMember) => (
                  <div key={member.studentId} className="flex items-center gap-2.5">
                    <Avatar name={member.student?.fullName} size="sm" />
                    <p className="text-sm text-dark flex-1 truncate">{member.student?.fullName || `User #${member.studentId}`}</p>
                    {member.isLeader && (
                      <span className="flex items-center gap-1 text-amber-600 text-xs font-medium">
                        <Crown size={12} />
                        Leader
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<UserMinus size={14} />}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={() => leaveGroupMutation.mutate(group.groupId)}
                  loading={leaveGroupMutation.isPending}
                >
                  Leave Group
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentGroupPage;
