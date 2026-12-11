import React from 'react';

const Input = ({ label, id, error, hint, required = false, className = '', ...rest }) => {
  const inputId = id || rest.name;
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`form-control ${error ? 'has-error' : ''} ${className}`}
        {...rest}
      />
      {error && <span className="form-error">{error}</span>}
      {!error && hint && <span className="form-hint">{hint}</span>}
    </div>
  );
};

export default Input;
