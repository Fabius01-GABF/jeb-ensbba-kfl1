import React from "react";
import { AlertCircle } from "lucide-react";

interface BaseFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
}

export interface TextInputProps
  extends BaseFieldProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> {}

export function TextInput({
  id,
  label,
  hint,
  error,
  required,
  className = "",
  ...props
}: TextInputProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[length:var(--text-sm)] font-bold text-[var(--text)]">
        {label}
        {required && (
          <span className="ml-1 text-[var(--danger)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={`min-h-[44px] w-full rounded-[var(--radius-md)] border bg-[var(--bg-elevated)] px-3.5 py-2.5 text-[length:var(--text-base)] text-[var(--text)] transition placeholder:text-[var(--jeb-ink-300)] focus:outline-none ${
          error ? "border-[var(--danger)]" : "border-[var(--border)] focus:border-[var(--primary)]"
        } ${className}`}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--danger)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface SelectFieldProps
  extends BaseFieldProps, Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  options: Array<{ value: string; label: string }>;
}

export function SelectField({
  id,
  label,
  hint,
  error,
  required,
  options,
  className = "",
  ...props
}: SelectFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[length:var(--text-sm)] font-bold text-[var(--text)]">
        {label}
        {required && (
          <span className="ml-1 text-[var(--danger)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        id={id}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={`min-h-[44px] w-full rounded-[var(--radius-md)] border bg-[var(--bg-elevated)] px-3.5 py-2.5 text-[length:var(--text-base)] text-[var(--text)] transition focus:outline-none ${
          error ? "border-[var(--danger)]" : "border-[var(--border)] focus:border-[var(--primary)]"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error && (
        <p id={hintId} className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--danger)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface TextareaFieldProps
  extends BaseFieldProps, Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {}

export function TextareaField({
  id,
  label,
  hint,
  error,
  required,
  className = "",
  ...props
}: TextareaFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[length:var(--text-sm)] font-bold text-[var(--text)]">
        {label}
        {required && (
          <span className="ml-1 text-[var(--danger)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        id={id}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={`min-h-[110px] w-full rounded-[var(--radius-md)] border bg-[var(--bg-elevated)] px-3.5 py-2.5 text-[length:var(--text-base)] text-[var(--text)] transition placeholder:text-[var(--jeb-ink-300)] focus:outline-none ${
          error ? "border-[var(--danger)]" : "border-[var(--border)] focus:border-[var(--primary)]"
        } ${className}`}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--danger)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
