import React, { useEffect, useState } from 'react';
import { Button, Input, Modal, Select, Textarea } from '../common';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getCurrentMonthKey } from '../../utils/formatters';

const PaymentFormModal = ({ isOpen, onClose, onSaved, tenants = [] }) => {
  const { showToast } = useToast();
  const [bulkGenerate, setBulkGenerate] = useState(false);
  const [tenantId, setTenantId] = useState('');
  const [billingMonth, setBillingMonth] = useState(getCurrentMonthKey());
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const monthKey = getCurrentMonthKey();
      setBillingMonth(monthKey);
      setDueDate(`${monthKey}-10`);
      setTenantId('');
      setAmount('');
      setNotes('');
      setBulkGenerate(false);
    }
  }, [isOpen]);

  const activeTenants = tenants.filter((t) => t.status === 'Aktif' && t.room);

  const handleTenantSelect = (id) => {
    setTenantId(id);
    const found = activeTenants.find((t) => t._id === id);
    if (found) {
      setAmount(String(found.monthlyRent));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!billingMonth || !dueDate) {
      showToast('Periode tagihan dan jatuh tempo wajib diisi.', 'error');
      return;
    }
    if (!bulkGenerate && !tenantId) {
      showToast('Pilih penghuni terlebih dahulu.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createPayment({
        bulkGenerate,
        tenant: tenantId,
        billingMonth,
        amount: amount ? Number(amount) : undefined,
        dueDate,
        notes,
      });
      showToast(res.message || 'Tagihan berhasil dibuat.');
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
      title="Buat Tagihan Sewa Bulanan"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form="payment-create-form" disabled={submitting}>
            {submitting ? 'Memproses...' : 'Buat Tagihan'}
          </Button>
        </>
      }
    >
      <form id="payment-create-form" onSubmit={handleSubmit}>
        <div
          style={{
            marginBottom: '1rem',
            padding: '0.75rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={bulkGenerate}
              onChange={(e) => setBulkGenerate(e.target.checked)}
            />
            Generate tagihan otomatis untuk semua penghuni aktif
          </label>
        </div>

        {!bulkGenerate && (
          <Select
            label="Penghuni"
            value={tenantId}
            onChange={(e) => handleTenantSelect(e.target.value)}
            options={activeTenants.map((t) => ({
              value: t._id,
              label: `${t.fullName} — Kamar ${t.room?.roomNumber || '-'}`,
            }))}
            placeholder="Pilih penghuni aktif..."
            required
          />
        )}

        <div className="form-grid-2">
          <Input
            label="Periode Tagihan"
            type="month"
            value={billingMonth}
            onChange={(e) => setBillingMonth(e.target.value)}
            required
          />
          <Input
            label="Tanggal Jatuh Tempo"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>

        {!bulkGenerate && (
          <Input
            label="Nominal Tagihan (IDR)"
            type="number"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        )}

        <Textarea
          label="Catatan (Opsional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Tagihan sewa kamar termasuk biaya kebersihan"
        />
      </form>
    </Modal>
  );
};

export default PaymentFormModal;
