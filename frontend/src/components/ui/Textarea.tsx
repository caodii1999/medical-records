import { useId } from 'react';
import { Field } from './Field';

type TextareaProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  testId?: string;
};

export function Textarea({ label, value, onChange, rows = 4, error, required, testId, ...rest }: TextareaProps) {
  const id = useId();
  return (
    <Field id={id} label={label} required={required} error={error}>
      <textarea
        {...rest}
        id={id}
        rows={rows}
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
