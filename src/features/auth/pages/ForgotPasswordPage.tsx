import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthLayout } from '../../../app/layouts/AuthLayout';
import { Input } from '../../../components/ui/Input/Input';
import { Button } from '../../../components/ui/Button/Button';
import { requestPasswordReset } from '../../../services/auth/auth.service';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import './ForgotPasswordPage.css';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { role } = useParams<{ role: string }>();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    try {
      setIsSubmitting(true);
      setError(null);
      await requestPasswordReset(email);
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthLayout
        heading="Check your email"
        subtext={`An email with password reset instructions has been sent to ${email}`}
      >
        <div className="forgot-password-success">
          <div className="success-icon-wrapper">
            <CheckCircle2 color="var(--color-primary-500)" size={64} strokeWidth={1.5} />
          </div>
          <p className="success-instruction">
            Please click on the link in the email to set a new password. If you don't see it, check your spam folder.
          </p>
          <Button 
            variant="primary" 
            fullWidth 
            onClick={() => navigate(`/login/${role || 'customer'}`)}
          >
            Back to Sign In
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      heading="Forgot Password?"
      subtext="No worries! Enter your email and we'll send you reset instructions."
      backTo={`/login/${role || 'customer'}`}
      backLabel="Back to Login"
    >
      <form className="forgot-password-form" onSubmit={handleSubmit}>
        <Input
          label="Email Address"
          type="email"
          placeholder="e.g. john@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          isRequired
          leftIcon={<Mail size={18} />}
          error={error || undefined}
          disabled={isSubmitting}
        />

        <div className="form-actions">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={isSubmitting}
            disabled={!email}
          >
            Send Reset Link
          </Button>
          
          <button 
            type="button" 
            className="back-btn" 
            onClick={() => navigate(`/login/${role || 'customer'}`)}
          >
            <ArrowLeft size={16} />
            Cancel
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
