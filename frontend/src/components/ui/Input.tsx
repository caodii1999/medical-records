import { useId } from 'react';
import { Field } from './Field';

type InputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'tel' | 'search';
  name?: string;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  testId?: string;
};

export function Input({ label, value, onChange, type = 'text', error, required, testId, ...rest }: InputProps) {
  const id = useId();
  return (
    <Field id={id} label={label} required={required} error={error}>
      <input
        {...rest}
        id={id}
        type={type}
        className={`field-control${error ? ' is-invalid' : ''}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        data-testid={testId}
      />
    </Field>
  );
}
