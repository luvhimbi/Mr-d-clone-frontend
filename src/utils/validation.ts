/* ============================================================
   VALIDATION UTILITIES
   Reusable validation rules for forms
   ============================================================ */

export type ValidationRule = (value: string) => string | null;

/** Check if a field has a value */
export const required = (fieldName: string): ValidationRule => {
  return (value: string) => {
    if (!value || value.trim() === '') {
      return `${fieldName} is required`;
    }
    return null;
  };
};

/** Validate email format */
export const email: ValidationRule = (value: string) => {
  if (!value) return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return 'Please enter a valid email address';
  }
  return null;
};

/** Validate password strength */
export const password: ValidationRule = (value: string) => {
  if (!value) return null;
  if (value.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!/[A-Z]/.test(value)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(value)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/[0-9]/.test(value)) {
    return 'Password must contain at least one number';
  }
  return null;
};

/** Validate phone number */
export const phoneNumber: ValidationRule = (value: string) => {
  if (!value) return null;
  const cleaned = value.replace(/[\s\-\(\)]/g, '');
  if (cleaned.length < 10) {
    return 'Please enter a valid phone number';
  }
  if (!/^\+?[0-9]+$/.test(cleaned)) {
    return 'Phone number can only contain digits and +';
  }
  return null;
};

/** Validate minimum length */
export const minLength = (min: number, fieldName: string): ValidationRule => {
  return (value: string) => {
    if (!value) return null;
    if (value.length < min) {
      return `${fieldName} must be at least ${min} characters`;
    }
    return null;
  };
};

/** Validate maximum length */
export const maxLength = (max: number, fieldName: string): ValidationRule => {
  return (value: string) => {
    if (!value) return null;
    if (value.length > max) {
      return `${fieldName} must be at most ${max} characters`;
    }
    return null;
  };
};

/** Match another field value (e.g., confirm password) */
export const matchField = (matchValue: string, fieldName: string): ValidationRule => {
  return (value: string) => {
    if (!value) return null;
    if (value !== matchValue) {
      return `Does not match ${fieldName}`;
    }
    return null;
  };
};

/** Run multiple validation rules and return first error */
export const validate = (value: string, rules: ValidationRule[]): string | null => {
  for (const rule of rules) {
    const error = rule(value);
    if (error) return error;
  }
  return null;
};

/** Validate all fields in a form */
export const validateForm = (
  values: Record<string, string>,
  rules: Record<string, ValidationRule[]>
): Record<string, string | null> => {
  const errors: Record<string, string | null> = {};
  for (const [field, fieldRules] of Object.entries(rules)) {
    errors[field] = validate(values[field] || '', fieldRules);
  }
  return errors;
};

/** Check if form has any errors */
export const hasErrors = (errors: Record<string, string | null>): boolean => {
  return Object.values(errors).some((error) => error !== null);
};

/** Calculate password strength (0-4) */
export const getPasswordStrength = (pw: string): number => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
};

export const PASSWORD_STRENGTH_LABELS = ['Weak', 'Fair', 'Good', 'Strong', 'Excellent'] as const;
export const PASSWORD_STRENGTH_COLORS = [
  'var(--color-error-500)',
  'var(--color-warning-500)',
  'var(--color-warning-600)',
  'var(--color-success-500)',
  'var(--color-success-600)',
] as const;
