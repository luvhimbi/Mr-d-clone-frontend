import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../../app/layouts/AuthLayout';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { useToast } from '../../../components/feedback/Toast';
import { useForm } from '../../../hooks/useForm';
import { required, email as emailRule } from '../../../utils/validation';
import { login } from '../../../services/auth/auth.service';
import './LoginPage.css';

const roleLabels: Record<string, string> = {
  customer: 'Customer',
  merchant: 'Merchant',
  driver: 'Driver',
  admin: 'Admin',
};

const brandMessages: Record<string, { heading: string; subtext: string }> = {
  customer: {
    heading: 'Your favourite food, delivered fast.',
    subtext: 'Order from the best restaurants and stores in your area. Hot meals, fresh groceries — all at your doorstep.',
  },
  merchant: {
    heading: 'Grow your business with Mr D.',
    subtext: 'Reach thousands of customers, manage orders effortlessly, and increase your revenue.',
  },
  driver: {
    heading: 'Drive. Earn. Repeat.',
    subtext: 'Be your own boss. Pick up deliveries and earn money on your own schedule.',
  },
  admin: {
    heading: 'Platform management hub.',
    subtext: 'Monitor operations, manage users, and oversee the entire Mr D ecosystem from one place.',
  },
};

export function LoginPage() {
  const { role = 'customer' } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const roleLabel = roleLabels[role] || 'Customer';
  const brand = brandMessages[role] || brandMessages.customer;

  const { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit } = useForm({
    initialValues: { email: '', password: '' },
    validationRules: {
      email: [required('Email'), emailRule],
      password: [required('Password')],
    },
    onSubmit: async (vals) => {
      setServerError(null);
      try {
        const res = await login(vals);
        const serverRole = res.role.toLowerCase();
        const portalRole = role.toLowerCase();

        console.log('[Login Debug]', { serverRole, portalRole });

        // If user logs in through the wrong portal, we allow it but notify them
        if (serverRole !== portalRole) {
          showToast({
            type: 'info',
            title: 'Role Redirect',
            message: `Logging you into the ${serverRole} dashboard...`,
          });
        } else {
          showToast({
            type: 'success',
            title: 'Welcome back!',
            message: `Logged in as ${res.email}`,
          });
        }

        // Always navigate to the dashboard matching their ACTUAL role from server
        navigate(`/dashboard/${serverRole}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
        setServerError(message);
      }
    },
  });

  return (
    <AuthLayout
      heading={brand.heading}
      subtext={brand.subtext}
      backTo="/"
      backLabel="Back to home"
    >
      <div className="login-page">
        <span className={`login-page__role-badge login-page__role-badge--${role}`}>
          {roleLabel}
        </span>

        <h2 className="login-page__title">Sign in to your account</h2>
        <p className="login-page__subtitle">
          Enter your credentials to access your {roleLabel.toLowerCase()} dashboard
        </p>

        {serverError && (
          <div className="login-page__alert" role="alert">
            <svg className="login-page__alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
            </svg>
            <span className="login-page__alert-text">{serverError}</span>
          </div>
        )}

        <form className="login-page__form" onSubmit={handleSubmit} noValidate>
          <Input
            label="Email address"
            name="email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            isRequired
            value={values.email}
            error={touched.email ? errors.email : null}
            onChange={handleChange}
            onBlur={handleBlur}
            leftIcon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            }
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            isRequired
            value={values.password}
            error={touched.password ? errors.password : null}
            onChange={handleChange}
            onBlur={handleBlur}
            leftIcon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            }
          />

          <div className="login-page__form-extras">
            <label className="login-page__remember">
              <input type="checkbox" name="remember" />
              <span className="login-page__remember-text">Remember me</span>
            </label>
            <Link to={`/forgot-password/${role}`} className="login-page__forgot">Forgot password?</Link>
          </div>

          <Button type="submit" fullWidth isLoading={isSubmitting} size="lg">
            Sign in
          </Button>
        </form>



        <div className="login-page__register-cta">
          <p className="login-page__register-text">
            Don't have an account?{' '}
            <Link to={`/register/${role}`} className="login-page__register-link">
              Create one now
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;
