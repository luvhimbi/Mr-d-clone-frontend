import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../../app/layouts/AuthLayout';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { useToast } from '../../../components/feedback/Toast';
import { useForm } from '../../../hooks/useForm';
import {
  required,
  email as emailRule,
  password as passwordRule,
  phoneNumber as phoneRule,
  matchField,
  minLength,
} from '../../../utils/validation';
import { register } from '../../../services/auth/auth.service';
import { UserRole, VEHICLE_TYPES } from '../../../types/user.types';
import type { RegisterPayload } from '../../../types/user.types';
import type { ValidationRule } from '../../../utils/validation';
import { AddressSearch } from '../../../components/ui/AddressSearch/AddressSearch';
import type { AddressResult } from '../../../components/ui/AddressSearch/AddressSearch';
import './RegisterPage.css';

/* ── Role helpers ── */

const roleLabels: Record<string, string> = {
  customer: 'Customer',
  merchant: 'Merchant',
  driver: 'Driver',
  admin: 'Admin',
};

const roleEnum: Record<string, UserRole> = {
  customer: UserRole.CUSTOMER,
  merchant: UserRole.MERCHANT,
  driver: UserRole.DRIVER,
  admin: UserRole.ADMIN,
};

const brandMessages: Record<string, { heading: string; subtext: string }> = {
  customer: {
    heading: 'Join Mr D today.',
    subtext: 'Create your account and start ordering from the best restaurants and stores near you.',
  },
  merchant: {
    heading: 'Partner with Mr D.',
    subtext: 'List your restaurant or store on South Africa\'s favourite delivery platform.',
  },
  driver: {
    heading: 'Start earning with Mr D.',
    subtext: 'Sign up as a driver and start delivering on your own terms.',
  },
  admin: {
    heading: 'Admin registration.',
    subtext: 'Create your administrator account for platform management.',
  },
};

/* ── Initial values by role ── */

function getInitialValues(role: string) {
  const base = {
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  };

  if (role === 'merchant') {
    return { ...base, restaurantName: '', address: '', description: '' };
  }
  if (role === 'driver') {
    return { ...base, vehicleType: '', licensePlate: '' };
  }
  return base;
}

/* ── Component ── */

export function RegisterPage() {
  const { role = 'customer' } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [agreed, setAgreed] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const roleLabel = roleLabels[role] || 'Customer';
  const brand = brandMessages[role] || brandMessages.customer;
  const hasExtraFields = role === 'merchant' || role === 'driver';


  const initialValues = useMemo(() => getInitialValues(role), [role]);

  const { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit, setFieldError, setFieldValue } =
    useForm({
      initialValues,
      validationRules: {
        firstName: [required('First name'), minLength(2, 'First name')],
        lastName: [required('Last name'), minLength(2, 'Last name')],
        email: [required('Email'), emailRule],
        phoneNumber: [required('Phone number'), phoneRule],
        password: [required('Password'), passwordRule],
        confirmPassword: [
          required('Confirm password'),
          ((val: string) => matchField(values.password, 'password')(val)) as ValidationRule,
        ],
        ...(role === 'merchant'
          ? {
              restaurantName: [required('Restaurant name')],
            }
          : {}),
        ...(role === 'driver'
          ? {
              vehicleType: [required('Vehicle type')],
              licensePlate: [required('License plate'), minLength(2, 'License plate')],
            }
          : {}),
      } as Record<string, ValidationRule[]>,
      onSubmit: async (vals) => {
        if (!agreed) {
          setFieldError('confirmPassword' as keyof typeof vals, 'You must agree to terms');
          return;
        }

        setServerError(null);
        try {
          const normalizedRole = role.toLowerCase();
          const targetRole = roleEnum[normalizedRole] || UserRole.CUSTOMER;
          
          const payload: RegisterPayload = {
            email: vals.email,
            password: vals.password,
            firstName: vals.firstName,
            lastName: vals.lastName,
            phoneNumber: vals.phoneNumber,
            role: targetRole,
            ...(normalizedRole === 'merchant'
              ? {
                  restaurantName: (vals as Record<string, string>).restaurantName,
                  address: (vals as Record<string, string>).address || undefined,
                  description: (vals as Record<string, string>).description || undefined,
                }
              : {}),
            ...(normalizedRole === 'driver'
              ? {
                  vehicleType: (vals as Record<string, string>).vehicleType,
                  licensePlate: (vals as Record<string, string>).licensePlate,
                }
              : {}),
          } as RegisterPayload;

          console.log('[Register Debug] Payload:', payload);
          const res = await register(payload);
          console.log('[Register Debug] Response:', res);
          
          setSuccess(true);
          showToast({
            type: 'success',
            title: 'Account created!',
            message: 'Please check your email to verify your account.',
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Registration failed. Please try again.';
          setServerError(message);
        }
      },
    });

  /* Step validation for multi-step */
  const canProceed = () => {
    const step1Fields = ['firstName', 'lastName', 'email', 'phoneNumber', 'password', 'confirmPassword'];
    for (const field of step1Fields) {
      if (!values[field as keyof typeof values]) return false;
    }
    return true;
  };

  const handleNext = () => {
    if (canProceed()) setStep(2);
  };

  /* ── Success View ── */
  if (success) {
    return (
      <AuthLayout heading={brand.heading} subtext={brand.subtext}>
        <div className="register-page__success">
          <div className="register-page__success-icon">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="register-page__success-title">You're all set!</h2>
          <p className="register-page__success-message">
            Your {roleLabel.toLowerCase()} account has been created. Check your email to verify your account and get started.
          </p>
          <Button size="lg" onClick={() => navigate(`/login/${role}`)}>
            Go to Sign In
          </Button>
        </div>
      </AuthLayout>
    );
  }

  /* ── Form View ── */
  return (
    <AuthLayout
      heading={brand.heading}
      subtext={brand.subtext}
      backTo={`/login/${role}`}
      backLabel="Back to login"
    >
      <div className="register-page">
        <span className={`register-page__role-badge register-page__role-badge--${role}`}>
          {roleLabel}
        </span>

        <h2 className="register-page__title">Create your account</h2>
        <p className="register-page__subtitle">
          Fill in the details below to get started as a {roleLabel.toLowerCase()}
        </p>

        {/* Multi-step indicator */}
        {hasExtraFields && (
          <div className="register-page__steps">
            <div className="register-page__step">
              <span className={`register-page__step-circle ${step >= 1 ? (step > 1 ? 'register-page__step-circle--completed' : 'register-page__step-circle--active') : ''}`}>
                {step > 1 ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : '1'}
              </span>
              <span className={`register-page__step-label ${step >= 1 ? 'register-page__step-label--active' : ''}`}>
                Personal Info
              </span>
            </div>
            <div className={`register-page__step-connector ${step > 1 ? 'register-page__step-connector--completed' : ''}`} />
            <div className="register-page__step">
              <span className={`register-page__step-circle ${step >= 2 ? 'register-page__step-circle--active' : ''}`}>
                2
              </span>
              <span className={`register-page__step-label ${step >= 2 ? 'register-page__step-label--active' : ''}`}>
                {role === 'merchant' ? 'Restaurant' : 'Vehicle'} Details
              </span>
            </div>
          </div>
        )}

        {serverError && (
          <div className="register-page__alert" role="alert">
            <svg className="register-page__alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
            </svg>
            <span className="register-page__alert-text">{serverError}</span>
          </div>
        )}

        <form className="register-page__form" onSubmit={handleSubmit} noValidate>
          {/* ── Step 1: Personal Information ── */}
          {(step === 1 || !hasExtraFields) && (
            <div className="register-page__section">
              <div className="register-page__row register-page__row--2">
                <Input
                  label="First name"
                  name="firstName"
                  placeholder="John"
                  autoComplete="given-name"
                  isRequired
                  value={values.firstName}
                  error={touched.firstName ? errors.firstName : null}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  leftIcon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                    </svg>
                  }
                />
                <Input
                  label="Last name"
                  name="lastName"
                  placeholder="Doe"
                  autoComplete="family-name"
                  isRequired
                  value={values.lastName}
                  error={touched.lastName ? errors.lastName : null}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </div>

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
                label="Phone number"
                name="phoneNumber"
                type="tel"
                placeholder="+27 12 345 6789"
                autoComplete="tel"
                isRequired
                value={values.phoneNumber}
                error={touched.phoneNumber ? errors.phoneNumber : null}
                onChange={handleChange}
                onBlur={handleBlur}
                leftIcon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                }
              />

              <div className="register-page__row register-page__row--2">
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  isRequired
                  showPasswordStrength
                  value={values.password}
                  error={touched.password ? errors.password : null}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <Input
                  label="Confirm password"
                  name="confirmPassword"
                  type="password"
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  isRequired
                  value={values.confirmPassword}
                  error={touched.confirmPassword ? errors.confirmPassword : null}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </div>

              {/* If single-step role, show terms and submit here */}
              {!hasExtraFields && (
                <>
                  <label className="register-page__terms">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                    />
                    <span className="register-page__terms-text">
                      I agree to the{' '}
                      <Link to="/legal/terms" className="register-page__terms-link">Terms of Service</Link>
                      {' '}and{' '}
                      <Link to="/legal/privacy" className="register-page__terms-link">Privacy Policy</Link>
                    </span>
                  </label>

                  <Button type="submit" fullWidth isLoading={isSubmitting} size="lg" disabled={!agreed}>
                    Create account
                  </Button>
                </>
              )}

              {/* Multi-step: next button */}
              {hasExtraFields && (
                <Button
                  type="button"
                  fullWidth
                  size="lg"
                  onClick={handleNext}
                  disabled={!canProceed()}
                  rightIcon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  }
                >
                  Continue
                </Button>
              )}
            </div>
          )}

          {/* ── Step 2: Role-Specific Fields ── */}
          {step === 2 && role === 'merchant' && (
            <div className="register-page__section">
              <h3 className="register-page__section-title">Restaurant Details</h3>

              <Input
                label="Restaurant name"
                name="restaurantName"
                placeholder="e.g. Ocean Basket"
                isRequired
                value={(values as Record<string, string>).restaurantName || ''}
                error={(touched as Record<string, boolean>).restaurantName ? (errors as Record<string, string | null>).restaurantName : null}
                onChange={handleChange}
                onBlur={handleBlur}
                leftIcon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                }
              />

              <div className="register-field-group">
                <label className="register-field-label">Restaurant Address</label>
                <AddressSearch 
                  onSelect={(address: AddressResult) => {
                    setFieldValue('address' as any, address.fullAddress);
                  }}
                  placeholder="Seach for your restaurant address..."
                />
                {(touched as Record<string, boolean>).address && (errors as Record<string, string | null>).address && (
                  <p className="input-error">{(errors as Record<string, string | null>).address}</p>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="description" className="form-field__label">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  className={`register-page__textarea${
                    (touched as Record<string, boolean>).description && (errors as Record<string, string | null>).description ? ' register-page__textarea--error' : ''
                  }`}
                  placeholder="Tell customers what makes your restaurant special..."
                  value={(values as Record<string, string>).description || ''}
                  onChange={handleChange as React.ChangeEventHandler<HTMLTextAreaElement>}
                  onBlur={handleBlur as React.FocusEventHandler<HTMLTextAreaElement>}
                  rows={3}
                />
              </div>

              <label className="register-page__terms">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <span className="register-page__terms-text">
                  I agree to the{' '}
                  <Link to="/legal/terms" className="register-page__terms-link">Terms of Service</Link>
                  {' '}and{' '}
                  <Link to="/legal/privacy" className="register-page__terms-link">Privacy Policy</Link>
                </span>
              </label>

              <div className="register-page__actions">
                <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="submit" fullWidth isLoading={isSubmitting} size="lg" disabled={!agreed}>
                  Create merchant account
                </Button>
              </div>
            </div>
          )}

          {step === 2 && role === 'driver' && (
            <div className="register-page__section">
              <h3 className="register-page__section-title">Vehicle Details</h3>

              <Select
                label="Vehicle type"
                name="vehicleType"
                isRequired
                options={VEHICLE_TYPES.map((v) => ({ value: v.value, label: v.label }))}
                placeholder="Select your vehicle type"
                value={(values as Record<string, string>).vehicleType || ''}
                error={(touched as Record<string, boolean>).vehicleType ? (errors as Record<string, string | null>).vehicleType : null}
                onChange={handleChange}
                onBlur={handleBlur}
              />

              <Input
                label="License plate"
                name="licensePlate"
                placeholder="e.g. CA 123-456"
                isRequired
                value={(values as Record<string, string>).licensePlate || ''}
                error={(touched as Record<string, boolean>).licensePlate ? (errors as Record<string, string | null>).licensePlate : null}
                onChange={handleChange}
                onBlur={handleBlur}
                leftIcon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                }
              />

              <label className="register-page__terms">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <span className="register-page__terms-text">
                  I agree to the{' '}
                  <Link to="/legal/terms" className="register-page__terms-link">Terms of Service</Link>
                  {', '}
                  <Link to="/legal/privacy" className="register-page__terms-link">Privacy Policy</Link>
                  {' '}and{' '}
                  <Link to="/legal/popi" className="register-page__terms-link">POPI Act</Link>
                </span>
              </label>

              <div className="register-page__actions">
                <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="submit" fullWidth isLoading={isSubmitting} size="lg" disabled={!agreed}>
                  Create driver account
                </Button>
              </div>
            </div>
          )}
        </form>

        <div className="register-page__login-cta">
          <p className="register-page__login-text">
            Already have an account?{' '}
            <Link to={`/login/${role}`} className="register-page__login-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}

export default RegisterPage;
