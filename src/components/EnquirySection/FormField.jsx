function ChevronDownIcon() {
  return (
    <svg
      className="enquire-field__chevron"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 7.5L10 12.5L15 7.5" />
    </svg>
  )
}

function ErrorAlertIcon() {
  return (
    <svg
      className="enquire-field__error-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 6.5v4" />
      <circle cx="10" cy="13.5" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

function FormField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  error = '',
  required = false,
  placeholder = '',
  options = [],
  prefix = '',
  rows = 4,
  autoComplete,
  inputMode,
  min,
  step,
  maxLength,
  disabled = false,
  className = '',
}) {
  const errorId = `${id}-error`
  const hasError = Boolean(error)

  const commonProps = {
    id,
    name,
    value,
    onChange,
    onBlur,
    disabled,
    required,
    'aria-required': required || undefined,
    'aria-invalid': hasError || undefined,
    'aria-describedby': hasError ? errorId : undefined,
  }

  function handleNumberWheel(event) {
    if (type === 'number') {
      event.currentTarget.blur()
    }
  }

  return (
    <div
      className={`enquire-field${hasError ? ' enquire-field--error' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      <label htmlFor={id} className="enquire-field__label">
        <span>{label}</span>
        {required && (
          <span className="enquire-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {type === 'select' ? (
        <div className="enquire-field__select-wrap">
          <select
            {...commonProps}
            className={`enquire-field__control enquire-field__select${
              !value ? ' enquire-field__select--placeholder' : ''
            }`}
          >
            <option value="">{placeholder || 'Select an option'}</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDownIcon />
        </div>
      ) : type === 'textarea' ? (
        <textarea
          {...commonProps}
          rows={rows}
          placeholder={placeholder}
          maxLength={maxLength}
          className="enquire-field__control enquire-field__textarea"
        />
      ) : prefix ? (
        <div className="enquire-field__prefix-wrap">
          <span className="enquire-field__prefix" aria-hidden="true">
            {prefix}
          </span>
          <input
            {...commonProps}
            type={type}
            placeholder={placeholder}
            autoComplete={autoComplete}
            inputMode={inputMode}
            min={min}
            step={step}
            maxLength={maxLength}
            onWheel={handleNumberWheel}
            className="enquire-field__control enquire-field__input enquire-field__input--prefixed"
          />
        </div>
      ) : (
        <input
          {...commonProps}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          min={min}
          step={step}
          maxLength={maxLength}
          onWheel={handleNumberWheel}
          className="enquire-field__control enquire-field__input"
        />
      )}

      {hasError && (
        <p id={errorId} className="enquire-field__error" role="alert">
          <ErrorAlertIcon />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

export default FormField
