import type { InputHTMLAttributes } from "react";

type TextFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id">;

/**
 * Labelled text field primitive. Hint and error are wired to the input
 * with aria-describedby; errors use wine (8.88:1 on porcelain) until a
 * semantic danger token is approved for the RSVP slice.
 */
export function TextField({ id, label, hint, error, ...inputProps }: TextFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-base font-medium text-ink">
        {label}
        {inputProps.required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {hint ? (
        <p id={hintId} className="text-sm text-ink">
          {hint}
        </p>
      ) : null}
      <input
        id={id}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={`min-h-11 w-full rounded-field border bg-porcelain px-3.5 py-2.5 text-base text-ink placeholder:text-ink/70 ${
          error ? "border-wine" : "border-stone"
        }`}
        {...inputProps}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-wine">
          {error}
        </p>
      ) : null}
    </div>
  );
}