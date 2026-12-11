import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import Button from './Button';

const ErrorState = ({
  title = 'Gagal Memuat Data',
  message = 'Terjadi kesalahan saat mengambil data dari server.',
  onRetry,
}) => {
  return (
    <div className="state-box" style={{ borderColor: '#fecaca', backgroundColor: '#fff5f5' }}>
      <div className="state-icon" style={{ backgroundColor: '#fee2e2', color: 'var(--color-danger)' }}>
        <AlertTriangle size={22} />
      </div>
      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#991b1b' }}>{title}</h3>
      <p style={{ fontSize: '0.875rem', color: '#7f1d1d', maxWidth: 440 }}>{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCcw size={15} />
          Coba Lagi
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
