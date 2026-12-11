import React from 'react';

const LoadingState = ({ message = 'Memuat data...' }) => {
  return (
    <div className="state-box" style={{ borderStyle: 'solid' }}>
      <div className="spinner" aria-hidden="true" />
      <p className="text-muted" style={{ fontSize: '0.9rem', fontWeight: 500 }}>
        {message}
      </p>
    </div>
  );
};

export default LoadingState;
