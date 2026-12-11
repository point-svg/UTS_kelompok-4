import React, { useEffect, useState } from 'react';
import { Button, Input, Modal, Select, Textarea } from '../common';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrencyIDR, formatMonthYearID } from '../../utils/formatters';

const UploadProofModal = ({ isOpen, onClose, onSaved, payment }) => {
  const { showToast } = useToast();
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
  const [proofUrl, setProofUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && payment) {
      setPaymentMethod(payment.paymentMethod || 'Transfer Bank');
      setProofUrl(payment.proofUrl || '');
      setNotes(payment.notes || '');
    }
  }, [isOpen, payment]);

  if (!payment) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setProofUrl(res.data.url);
      showToast('Foto bukti transfer berhasil diunggah.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!proofUrl.trim()) {
      showToast('Unggah foto atau masukkan URL bukti transfer terlebih dahulu.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.updatePayment(payment._id, {
        paymentMethod,
        proofUrl,
        notes,
      });
      showToast('Bukti transfer terkirim. Menunggu verifikasi admin.');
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
      title={`Kirim Bukti Bayar — ${formatMonthYearID(payment.billingMonth)}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form="upload-proof-form" disabled={submitting || uploading}>
            {submitting ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
          </Button>
        </>
      }
    >
      <div
        style={{
          padding: '0.85rem',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-primary-light)',
          marginBottom: '1rem',
        }}
      >
        <div style={{ fontSize: '0.82rem', color: 'var(--color-primary)' }}>
          Total Tagihan Kamar {payment.room?.roomNumber || '-'}
        </div>
        <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>
          {formatCurrencyIDR(payment.amount)}
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--color-text)', marginTop: 4 }}>
          Pencatatan manual akademik: transfer ke rekening pengelola kos lalu unggah bukti di bawah ini.
        </div>
      </div>

      <form id="upload-proof-form" onSubmit={handleSubmit}>
        <Select
          label="Metode Pembayaran"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          options={[
            { value: 'Transfer Bank', label: 'Transfer Bank (Manual)' },
            { value: 'QRIS Manual', label: 'QRIS (Upload Struk)' },
            { value: 'Tunai', label: 'Tunai via Pengelola' },
          ]}
        />

        <div className="form-group">
          <label htmlFor="proof-file-input" className="form-label">
            Unggah Foto Bukti Transfer (JPG/PNG)
          </label>
          <input
            id="proof-file-input"
            type="file"
            accept="image/*"
            className="form-control"
            onChange={handleFileChange}
            disabled={uploading}
          />
          {uploading && <span className="form-hint">Mengunggah gambar...</span>}
        </div>

        <Input
          label="URL Bukti Transfer"
          value={proofUrl}
          onChange={(e) => setProofUrl(e.target.value)}
          placeholder="/uploads/... atau tautan gambar bukti"
          required
        />

        {proofUrl && (
          <img
            src={proofUrl}
            alt="Preview bukti pembayaran"
            style={{
              maxHeight: 180,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              marginBottom: '1rem',
            }}
          />
        )}

        <Textarea
          label="Catatan Pembayaran (Opsional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Transfer dari BCA a.n. Budi Santoso"
        />
      </form>
    </Modal>
  );
};

export default UploadProofModal;
