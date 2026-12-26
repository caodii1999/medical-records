import type { ReactNode } from 'react';
import './Field.css';

type FieldProps = {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

/** Phần chung của Input, Select, Textarea: nhãn, dấu bắt buộc, dòng lỗi. Không dùng trực tiếp ở màn hình. */
export function Field({ id, label, required, error, children }: FieldProps) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
        {required && (
          <span className="field-required" aria-hidden="true">
            {' *'}
          </span>
        )}
      </label>
      {children}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
