import React from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mic, Mail, ArrowLeft } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import authApi from '@/services/api/authApi';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
});
type FormValues = z.infer<typeof schema>;

const ForgotPasswordPage: React.FC = () => {
  const [sent, setSent] = React.useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await authApi.forgotPassword(values);
      setSent(true);
    } catch (_) {
      // Always show success for security
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-lg bg-brand flex items-center justify-center">
            <Mic size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold text-dark">OratorAI</span>
        </div>

        {sent ? (
          <div className="text-center py-8">
            <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
              <Mail size={24} className="text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-dark mb-2">Check your email</h2>
            <p className="text-muted text-sm mb-6">
              If an account with that email exists, we've sent a password reset link.
            </p>
            <Link to="/login" className="text-brand font-semibold hover:underline text-sm">
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-dark mb-6 transition-colors">
              <ArrowLeft size={14} />
              Back to sign in
            </Link>

            <h1 className="text-3xl font-bold text-dark mb-1">Forgot password?</h1>
            <p className="text-muted mb-8">Enter your email to receive a reset link</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                leftIcon={<Mail size={16} />}
                error={errors.email?.message}
                {...register('email')}
                id="forgot-email"
                required
              />
              <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
                Send reset link
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
