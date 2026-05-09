import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../../app/layouts/AuthLayout';
import { Input } from '../../../components/ui/Input/Input';
import { Button } from '../../../components/ui/Button/Button';
import { resetPassword } from '../../../services/auth/auth.service';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import './ResetPasswordPage.css';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      setError('Invalid or missing reset token.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await resetPassword({ token, newPassword: password });
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password. The link might be expired.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthLayout
        heading="Password Reset Complete"
        subtext="Your password has been successfully updated."
      >
        <div className="reset-password-success">
          <div className="success-icon-wrapper">
            <CheckCircle2 color="var(--color-primary-500)" size={64} strokeWidth={1.5} />
          </div>
          <p className="success-instruction">
            You can now use your new password to sign in to your account.
          </p>
          <Button 
            variant="primary" 
            fullWidth 
            onClick={() => navigate('/login/customer')}
          >
            Go to Login
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (!token) {
    return (
      <AuthLayout
        heading="Invalid Reset Link"
        subtext="The password reset link is missing or malformed."
      >
        <div className="reset-password-error">
          <div className="error-icon-wrapper">
            <AlertCircle color="var(--color-error-500)" size={64} strokeWidth={1.5} />
          </div>
          <p className="error-instruction">
            Please request a new password reset link from the login page.
          </p>
          <Button 
            variant="outline" 
            fullWidth 
            onClick={() => navigate('/login/customer')}
          >
            Back to Login
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      heading="Set New Password"
      subtext="Choose a strong password to secure your account."
    >
      <form className="reset-password-form" onSubmit={handleSubmit}>
        <Input
          label="New Password"
          type="password"
          placeholder="Min. 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          isRequired
          leftIcon={<Lock size={18} />}
          disabled={isSubmitting}
        />

        <Input
          label="Confirm New Password"
          type="password"
          placeholder="Repeat your new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          isRequired
          leftIcon={<Lock size={18} />}
          error={error || undefined}
          disabled={isSubmitting}
        />

        <div className="form-actions">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={isSubmitting}
            disabled={!password || !confirmPassword}
          >
            Reset Password
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
