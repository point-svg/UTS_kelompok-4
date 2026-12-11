import React from 'react';

const Textarea = ({ label, id, error, hint, required = false, className = '', ...rest }) => {
  const areaId = id || rest.name;
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={areaId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        className={`form-control form-textarea ${error ? 'has-error' : ''} ${className}`}
        {...rest}
      />
      {error && <span className="form-error">{error}</span>}
      {!error && hint && <span className="form-hint">{hint}</span>}
    </div>
  );
};

export default Textarea;
