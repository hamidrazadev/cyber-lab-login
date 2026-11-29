type TextFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  autoComplete?: string;
};

export default function TextField({
  id,
  label,
  value,
  onChange,
  hint,
  autoComplete,
}: TextFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="ui-input"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={hintId}
        autoComplete={autoComplete}
      />
      {hint ? <p id={hintId} className="ui-field__hint">{hint}</p> : null}
    </div>
  );
}
