// A labeled form input with an inline validation error shown directly below
// the field (NFR-3: errors appear inline, next to the field, not as an
// alert() popup — validation here is synchronous so the error appears in the
// same render pass as the submit attempt, well under the 300ms budget).

export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  as = "input",
  rows,
  placeholder,
  autoComplete,
}) {
  const inputId = `field-${name}`;
  const Component = as === "textarea" ? "textarea" : "input";

  return (
    <div className="form-field">
      <label htmlFor={inputId}>{label}</label>
      <Component
        id={inputId}
        name={name}
        type={as === "textarea" ? undefined : type}
        rows={as === "textarea" ? rows || 4 : undefined}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={error ? "input-error" : ""}
      />
      {error && (
        <p id={`${inputId}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
