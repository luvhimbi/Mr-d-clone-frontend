import type { SelectHTMLAttributes, ChangeEvent } from 'react';
import './Select.css';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label?: string;
  error?: string | null;
  helperText?: string;
  options: SelectOption[];
  placeholder?: string;
  isRequired?: boolean;
  onChange?: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
}

export function Select({
  label,
  error,
  helperText,
  options,
  placeholder = 'Select an option',
  isRequired = false,
  className = '',
  id,
  value,
  onChange,
  ...rest
}: SelectProps) {
  const fieldId = id || rest.name || label?.toLowerCase().replace(/\s+/g, '-');
  const isPlaceholder = !value || value === '';

  const selectClasses = [
    'form-select__input',
    error && 'form-select__input--error',
    isPlaceholder && 'form-select__input--placeholder',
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
        <select
          id={fieldId}
          className={selectClasses}
          value={value}
          onChange={onChange as SelectHTMLAttributes<HTMLSelectElement>['onChange']}
          aria-invalid={!!error}
          {...rest}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <span className="form-field__error" role="alert">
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

export default Select;
