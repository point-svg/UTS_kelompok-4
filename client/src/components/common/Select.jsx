import React from 'react';

const Select = ({
  label,
  id,
  options = [],
  error,
  hint,
  required = false,
  placeholder,
  className = '',
  ...rest
}) => {
  const selectId = id || rest.name;
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`form-control ${error ? 'has-error' : ''} ${className}`}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="form-error">{error}</span>}
      {!error && hint && <span className="form-hint">{hint}</span>}
    </div>
  );
};

export default Select;
