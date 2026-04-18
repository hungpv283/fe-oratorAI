import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Mail, Shield, Camera } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Avatar from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/authStore';
import userApi from '@/services/api/userApi';
import authApi from '@/services/api/authApi';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name required'),
  lastName: z.string().min(1, 'Last name required'),
  studyMajor: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'Min. 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

const SettingsPage: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const queryClient = useQueryClient();

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profErrors, isSubmitting: profSubmitting } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: user?.firstName, lastName: user?.lastName, studyMajor: user?.studyMajor },
  });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors, isSubmitting: pwdSubmitting } } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const onSaveProfile = async (data: ProfileForm) => {
    try {
      const res = await userApi.updateProfile(data);
      if (res.data?.data) setUser({ ...user!, ...res.data.data });
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const onChangePassword = async (data: PasswordForm) => {
    try {
      await authApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed successfully');
      resetPwd();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to change password.';
      toast.error(msg);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await userApi.uploadAvatar(file);
      const avatarUrl = res.data?.data?.avatarUrl;
      if (avatarUrl) setUser({ ...user!, avatar: avatarUrl });
      toast.success('Avatar updated');
    } catch {
      toast.error('Failed to upload avatar');
    }
  };

  return (
    <div className="space-y-6 page-enter max-w-2xl">
      <PageHeader title="Settings" description="Manage your account settings" />

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <Avatar src={user?.avatar} name={user?.fullName} size="xl" />
          <div>
            <label htmlFor="avatar-upload" className="cursor-pointer">
              <Button type="button" variant="secondary" size="sm" icon={<Camera size={14} />} onClick={() => {}}>
                Change Photo
              </Button>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </label>
            <p className="text-xs text-muted mt-1.5">JPG, PNG or GIF. Max 5MB.</p>
          </div>
        </div>

        <form onSubmit={handleProfile(onSaveProfile)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First name"
              error={profErrors.firstName?.message}
              {...regProfile('firstName')}
              id="set-first-name"
            />
            <Input
              label="Last name"
              error={profErrors.lastName?.message}
              {...regProfile('lastName')}
              id="set-last-name"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-dark">Email</label>
            <div className="flex items-center gap-2 p-2.5 bg-surface rounded-lg text-sm text-muted">
              <Mail size={14} />
              {user?.email}
              {user?.isEmailVerified && (
                <span className="ml-auto text-xs text-green-600 font-medium">Verified</span>
              )}
            </div>
          </div>

          <Input
            label="Study Major"
            placeholder="e.g., Computer Science"
            error={profErrors.studyMajor?.message}
            {...regProfile('studyMajor')}
            id="set-major"
          />

          <Button type="submit" loading={profSubmitting}>Save Changes</Button>
        </form>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
        </CardHeader>

        <form onSubmit={handlePwd(onChangePassword)} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            error={pwdErrors.currentPassword?.message}
            {...regPwd('currentPassword')}
            id="set-current-password"
            required
          />
          <Input
            label="New Password"
            type="password"
            placeholder="Min. 8 characters"
            error={pwdErrors.newPassword?.message}
            {...regPwd('newPassword')}
            id="set-new-password"
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            error={pwdErrors.confirmPassword?.message}
            {...regPwd('confirmPassword')}
            id="set-confirm-password"
            required
          />
          <Button type="submit" loading={pwdSubmitting} icon={<Shield size={14} />}>
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default SettingsPage;
