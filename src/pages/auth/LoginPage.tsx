import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mic, Mail, Lock, GraduationCap, BookOpen, Shield, ChevronRight, ArrowLeft } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import authApi from '@/services/api/authApi';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import type { AuthUser } from '@/types/auth.types';
import { clsx } from 'clsx';

const schema = z.object({
  emailOrUsername: z.string().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

// ─── Role config ──────────────────────────────────────────────────────────────
interface RoleConfig {
  name: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  route: string;
}

const roleConfigs: Record<string, RoleConfig> = {
  student: {
    name: 'Student',
    label: 'Student',
    description: 'Upload presentations, view AI analysis and feedback',
    icon: <GraduationCap size={28} />,
    color: 'text-blue-600',
    bg: 'bg-blue-50 border-blue-200 hover:border-blue-400',
    route: '/student',
  },
  instructor: {
    name: 'Instructor',
    label: 'Instructor',
    description: 'Manage classes, review submissions and approve reports',
    icon: <BookOpen size={28} />,
    color: 'text-purple-600',
    bg: 'bg-purple-50 border-purple-200 hover:border-purple-400',
    route: '/instructor',
  },
  admin: {
    name: 'Admin',
    label: 'Administrator',
    description: 'Full system access — users, courses, and settings',
    icon: <Shield size={28} />,
    color: 'text-rose-600',
    bg: 'bg-rose-50 border-rose-200 hover:border-rose-400',
    route: '/admin',
  },
};

// ─── Component ─────────────────────────────────────────────────────────────────
const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  // Step management
  const [step, setStep] = useState<'credentials' | 'select-role'>('credentials');
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [pendingUser, setPendingUser] = useState<AuthUser | null>(null);
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  // Step 1: Validate credentials
  const onSubmit = async (values: FormValues) => {
    try {
      const res = await authApi.login(values);
      const { user, tokens } = res.data;

      // Normalize roles from [{roleName}] → string[]
      const rawRoles = user.roles as unknown as (string | { roleName: string })[];
      const normalizedRoles = rawRoles?.map((r) =>
        typeof r === 'string' ? r.toLowerCase() : (r.roleName ?? '').toLowerCase()
      ) || [];

      if (normalizedRoles.length === 0) {
        toast.error('Your account has no roles assigned. Please contact support.');
        return;
      }

      // Store pending auth data
      setPendingUser(user);
      setPendingToken(tokens.accessToken);
      setAvailableRoles(normalizedRoles);

      // If only 1 role — skip selector
      if (normalizedRoles.length === 1) {
        finalizeLogin(user, tokens.accessToken, normalizedRoles[0]);
      } else {
        setStep('select-role');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Login failed. Please check your credentials.';
      toast.error(msg);
    }
  };

  // Step 2: Confirm role selection
  const finalizeLogin = (user: AuthUser, token: string, role: string) => {
    setAuth(user, token);

    const config = roleConfigs[role];
    const route = config?.route || '/student';

    toast.success(`Welcome back, ${user.firstName}! Logging in as ${config?.label || role}.`);
    navigate(route);
  };

  const handleRoleConfirm = () => {
    if (!selectedRole || !pendingUser || !pendingToken) return;
    finalizeLogin(pendingUser, pendingToken, selectedRole);
  };

  // ─── Render: credentials step ───────────────────────────────────────────────
  const renderCredentials = () => (
    <>
      <h1 className="text-3xl font-bold text-dark mb-1">Sign in</h1>
      <p className="text-muted mb-8">Enter your credentials to continue</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email or Username"
          type="text"
          placeholder="Enter your email or username"
          leftIcon={<Mail size={16} />}
          error={errors.emailOrUsername?.message}
          {...register('emailOrUsername')}
          id="login-identifier"
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          leftIcon={<Lock size={16} />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="text-muted hover:text-dark transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
          error={errors.password?.message}
          {...register('password')}
          id="login-password"
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm text-brand-link hover:text-brand transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
          Continue
        </Button>
      </form>

      <p className="text-sm text-center text-muted mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-brand font-semibold hover:underline">
          Sign up
        </Link>
      </p>
    </>
  );

  // ─── Render: role selection step ─────────────────────────────────────────────
  const renderRoleSelect = () => (
    <>
      <button
        onClick={() => { setStep('credentials'); setSelectedRole(null); }}
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-dark mb-6 transition-colors"
      >
        <ArrowLeft size={14} />
        Back
      </button>

      <h1 className="text-2xl font-bold text-dark mb-1">Select your role</h1>
      <p className="text-muted mb-6 text-sm">
        Your account has multiple roles. Choose how you'd like to continue.
      </p>

      <div className="space-y-3">
        {availableRoles.map((role) => {
          const config = roleConfigs[role];
          if (!config) return null;
          const isSelected = selectedRole === role;

          return (
            <button
              key={role}
              type="button"
              id={`role-${role}`}
              onClick={() => setSelectedRole(role)}
              className={clsx(
                'w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-150',
                config.bg,
                isSelected
                  ? 'ring-2 ring-offset-2 ring-brand border-brand/50 shadow-sm scale-[1.01]'
                  : 'border-transparent'
              )}
            >
              <div className={clsx('shrink-0', config.color)}>
                {config.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className={clsx('font-semibold text-sm', config.color)}>{config.label}</p>
                <p className="text-xs text-muted mt-0.5">{config.description}</p>
              </div>
              <div className={clsx(
                'shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                isSelected ? 'border-brand bg-brand' : 'border-gray-300 bg-white'
              )}>
                {isSelected && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      <Button
        fullWidth
        size="lg"
        className="mt-6"
        disabled={!selectedRole}
        onClick={handleRoleConfirm}
        iconRight={<ChevronRight size={16} />}
      >
        Continue as {selectedRole ? roleConfigs[selectedRole]?.label : '...'}
      </Button>
    </>
  );

  // ─── Main render ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white flex">
      {/* Left — Branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-dark p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center">
            <Mic size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">OratorAI</span>
        </div>

        <div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Elevate your<br />
            <span className="text-brand">presentation skills</span><br />
            with AI.
          </h2>
          <p className="text-gray-400 text-lg">
            Upload your slides and audio, get instant AI-powered analysis and feedback.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Students', value: '10K+' },
            { label: 'Presentations Analyzed', value: '50K+' },
            { label: 'Accuracy Rate', value: '94%' },
          ].map((stat) => (
            <div key={stat.label} className="bg-dark-card rounded-xl p-4">
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-lg bg-brand flex items-center justify-center">
              <Mic size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-dark">OratorAI</span>
          </div>

          {/* Step indicator */}
          {step === 'select-role' && (
            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-xs text-muted font-medium">Credentials</span>
              </div>
              <div className="h-px w-6 bg-gray-200" />
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full bg-brand flex items-center justify-center text-white text-xs font-bold">2</div>
                <span className="text-xs text-dark font-semibold">Select Role</span>
              </div>
            </div>
          )}

          {step === 'credentials' ? renderCredentials() : renderRoleSelect()}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
