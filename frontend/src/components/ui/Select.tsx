import { useId } from 'react';
import { Field } from './Field';
import { Icon } from './Icon';
import './Select.css';

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  testId?: string;
};

export function Select({
  label,
  value,
  options,
  onChange,
  placeholder,
  error,
  required,
  disabled,
  testId,
}: SelectProps) {
  const id = useId();
  return (
    <Field id={id} label={label} required={required} error={error}>
      <span className="select">
        <select
          id={id}
          className={`field-control select-control${value ? '' : ' is-empty'}${error ? ' is-invalid' : ''}`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          data-testid={testId}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" />
      </span>
    </Field>
  );
}
