import React, { useEffect, useState } from 'react';
import { Button, Modal, StatusBadge, Textarea } from '../common';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrencyIDR, formatDateID, formatMonthYearID } from '../../utils/formatters';

const VerifyPaymentModal = ({ isOpen, onClose, onSaved, payment }) => {
  const { showToast } = useToast();
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && payment) {
      setRejectionReason(payment.rejectionReason || '');
    }
  }, [isOpen, payment]);

  if (!payment) return null;

  const handleDecision = async (nextStatus) => {
    if (nextStatus === 'Ditolak' && !rejectionReason.trim()) {
      showToast('Isi alasan penolakan terlebih dahulu.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.updatePayment(payment._id, {
        status: nextStatus,
        rejectionReason: nextStatus === 'Ditolak' ? rejectionReason : '',
      });
      showToast(
        nextStatus === 'Lunas'
          ? 'Pembayaran berhasil diverifikasi sebagai Lunas.'
          : 'Pembayaran ditolak dengan catatan.'
      );
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Verifikasi Pembayaran — ${payment.tenant?.fullName || ''}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Tutup
          </Button>
          {payment.status !== 'Lunas' && (
            <>
              <Button
                variant="danger"
                onClick={() => handleDecision('Ditolak')}
                disabled={submitting}
              >
                Tolak Bukti
              </Button>
              <Button
                variant="primary"
                onClick={() => handleDecision('Lunas')}
                disabled={submitting}
              >
                Setujui (Lunas)
              </Button>
            </>
          )}
        </>
      }
    >
      <div className="detail-kv-list" style={{ marginBottom: '1rem' }}>
        <div className="detail-kv-item">
          <span className="text-muted">Penghuni / Kamar</span>
          <span className="font-semibold">
            {payment.tenant?.fullName} (Kamar {payment.room?.roomNumber || '-'})
          </span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Periode</span>
          <span>{formatMonthYearID(payment.billingMonth)}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Nominal</span>
          <span className="font-bold text-primary">{formatCurrencyIDR(payment.amount)}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Status Saat Ini</span>
          <StatusBadge status={payment.status} />
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Jatuh Tempo</span>
          <span>{formatDateID(payment.dueDate)}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Metode</span>
          <span>{payment.paymentMethod}</span>
        </div>
      </div>

      {payment.proofUrl ? (
        <div style={{ marginBottom: '1rem' }}>
          <p className="form-label" style={{ marginBottom: '0.4rem' }}>
            Bukti Transfer
          </p>
          <a href={payment.proofUrl} target="_blank" rel="noreferrer">
            <img
              src={payment.proofUrl}
              alt="Bukti pembayaran penghuni"
              style={{
                width: '100%',
                maxHeight: 260,
                objectFit: 'contain',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg)',
              }}
            />
          </a>
        </div>
      ) : (
        <p className="text-muted" style={{ marginBottom: '1rem', fontSize: '0.85rem' }}>
          Penghuni belum mengunggah foto bukti transfer. Anda tetap dapat mengonfirmasi lunas secara manual (misal pembayaran tunai).
        </p>
      )}

      {payment.status !== 'Lunas' && (
        <Textarea
          label="Alasan Penolakan (isi jika menolak bukti)"
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          placeholder="Contoh: Nominal tidak sesuai atau bukti buram"
        />
      )}
    </Modal>
  );
};

export default VerifyPaymentModal;
