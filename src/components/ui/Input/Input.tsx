import { useState, type InputHTMLAttributes, type ReactNode, type ChangeEvent } from 'react';
import { getPasswordStrength, PASSWORD_STRENGTH_LABELS, PASSWORD_STRENGTH_COLORS } from '../../../utils/validation';
import './Input.css';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  error?: string | null;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  isRequired?: boolean;
  showPasswordStrength?: boolean;
  onChange?: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  isRequired = false,
  showPasswordStrength = false,
  type = 'text',
  className = '',
  id,
  value,
  onChange,
  ...rest
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const fieldId = id || rest.name || label?.toLowerCase().replace(/\s+/g, '-');
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;
  const strength = showPasswordStrength && isPassword ? getPasswordStrength(String(value || '')) : 0;

  const inputClasses = [
    'form-field__input',
    error && 'form-field__input--error',
    leftIcon && 'form-field__input--with-left-icon',
    (rightIcon || isPassword) && 'form-field__input--with-right-icon',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="form-field">
      {label && (
        <label
          htmlFor={fieldId}
          className={`form-field__label${isRequired ? ' form-field__label--required' : ''}`}
        >
          {label}
        </label>
      )}

      <div className="form-field__input-wrapper">
        {leftIcon && <span className="form-field__icon form-field__icon--left">{leftIcon}</span>}

        <input
          id={fieldId}
          type={inputType}
          className={inputClasses}
          value={value}
          onChange={onChange as InputHTMLAttributes<HTMLInputElement>['onChange']}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            className="form-field__icon-btn"
            onClick={() => setShowPassword((p) => !p)}
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}

        {rightIcon && !isPassword && (
          <span className="form-field__icon form-field__icon--right">{rightIcon}</span>
        )}
      </div>

      {/* Password strength meter */}
      {showPasswordStrength && isPassword && String(value || '').length > 0 && (
        <div className="password-strength">
          <div className="password-strength__bars">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`password-strength__bar${i < strength ? ' password-strength__bar--active' : ''}`}
                style={i < strength ? { backgroundColor: PASSWORD_STRENGTH_COLORS[strength - 1] } : undefined}
              />
            ))}
          </div>
          <span
            className="password-strength__label"
            style={{ color: PASSWORD_STRENGTH_COLORS[strength - 1] || 'var(--color-neutral-400)' }}
          >
            {strength > 0 ? PASSWORD_STRENGTH_LABELS[strength - 1] : 'Too weak'}
          </span>
        </div>
      )}

      {error && (
        <span id={`${fieldId}-error`} className="form-field__error" role="alert">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
          </svg>
          {error}
        </span>
      )}

      {helperText && !error && <span className="form-field__helper">{helperText}</span>}
    </div>
  );
}

export default Input;
