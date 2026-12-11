import React, { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '../common';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  identityNumber: '',
  room: '',
  checkInDate: new Date().toISOString().slice(0, 10),
  checkOutDate: '',
  monthlyRent: '',
  status: 'Aktif',
  emergencyContact: '',
  createUserAccount: false,
  accountPassword: '',
};

const TenantFormModal = ({ isOpen, onClose, onSaved, initialData, rooms = [] }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setForm({
          fullName: initialData.fullName || '',
          email: initialData.email || '',
          phone: initialData.phone || '',
          identityNumber: initialData.identityNumber || '',
          room: initialData.room?._id || initialData.room || '',
          checkInDate: initialData.checkInDate
            ? new Date(initialData.checkInDate).toISOString().slice(0, 10)
            : '',
          checkOutDate: initialData.checkOutDate
            ? new Date(initialData.checkOutDate).toISOString().slice(0, 10)
            : '',
          monthlyRent: String(initialData.monthlyRent ?? ''),
          status: initialData.status || 'Aktif',
          emergencyContact: initialData.emergencyContact || '',
          createUserAccount: false,
          accountPassword: '',
        });
      } else {
        setForm({
          ...initialForm,
          checkInDate: new Date().toISOString().slice(0, 10),
        });
      }
      setErrors({});
    }
  }, [isOpen, initialData]);

  const availableRooms = rooms.filter(
    (r) =>
      r.status === 'Kosong' ||
      r.status === 'Dipesan' ||
      (initialData && String(r._id) === String(initialData.room?._id || initialData.room))
  );

  const handleRoomChange = (roomId) => {
    const selected = rooms.find((r) => String(r._id) === String(roomId));
    setForm((prev) => ({
      ...prev,
      room: roomId,
      monthlyRent: selected ? String(selected.price) : prev.monthlyRent,
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Nama lengkap wajib diisi.';
    if (!form.email.trim()) next.email = 'Email wajib diisi.';
    if (!form.phone.trim()) next.phone = 'Nomor telepon wajib diisi.';
    if (!form.identityNumber.trim()) next.identityNumber = 'Nomor identitas (demo) wajib diisi.';
    if (!form.checkInDate) next.checkInDate = 'Tanggal masuk wajib diisi.';
    if (form.monthlyRent === '' || Number(form.monthlyRent) < 0)
      next.monthlyRent = 'Harga sewa wajib valid.';
    if (!initialData && form.createUserAccount && form.accountPassword.length < 6) {
      next.accountPassword = 'Password akun login minimal 6 karakter.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        room: form.room || null,
        checkOutDate: form.checkOutDate || null,
        monthlyRent: Number(form.monthlyRent),
      };

      if (initialData?._id) {
        await api.updateTenant(initialData._id, payload);
        showToast('Data penghuni berhasil diperbarui.');
      } else {
        await api.createTenant(payload);
        showToast('Penghuni baru berhasil ditambahkan.');
      }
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
      title={initialData ? `Edit Penghuni: ${initialData.fullName}` : 'Tambah Penghuni Baru'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form="tenant-form" disabled={submitting}>
            {submitting ? 'Menyimpan...' : initialData ? 'Simpan Perubahan' : 'Simpan Penghuni'}
          </Button>
        </>
      }
    >
      <form id="tenant-form" onSubmit={handleSubmit}>
        <div className="form-grid-2">
          <Input
            label="Nama Lengkap"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            error={errors.fullName}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
            required
          />
          <Input
            label="Nomor Telepon / WA"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            error={errors.phone}
            required
          />
          <Input
            label="Nomor Identitas (KTP Demo)"
            value={form.identityNumber}
            onChange={(e) => setForm({ ...form, identityNumber: e.target.value })}
            placeholder="327301xxxxxxxxxx"
            error={errors.identityNumber}
            required
          />
          <Select
            label="Pilih Kamar"
            value={form.room}
            onChange={(e) => handleRoomChange(e.target.value)}
            options={availableRooms.map((r) => ({
              value: r._id,
              label: `Kamar ${r.roomNumber} (${r.roomType}) - Rp ${Number(r.price).toLocaleString('id-ID')}`,
            }))}
            placeholder="-- Belum Pilih Kamar --"
          />
          <Input
            label="Harga Sewa / Bulan (IDR)"
            type="number"
            value={form.monthlyRent}
            onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
            error={errors.monthlyRent}
            required
          />
          <Input
            label="Tanggal Masuk"
            type="date"
            value={form.checkInDate}
            onChange={(e) => setForm({ ...form, checkInDate: e.target.value })}
            error={errors.checkInDate}
            required
          />
          <Input
            label="Tanggal Keluar (Opsional)"
            type="date"
            value={form.checkOutDate}
            onChange={(e) => setForm({ ...form, checkOutDate: e.target.value })}
          />
          <Select
            label="Status Penghuni"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={[
              { value: 'Aktif', label: 'Aktif' },
              { value: 'Menunggu', label: 'Menunggu' },
              { value: 'Keluar', label: 'Keluar' },
            ]}
          />
          <Input
            label="Kontak Darurat"
            value={form.emergencyContact}
            onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
            placeholder="Nama & No. HP keluarga"
          />
        </div>

        {!initialData && (
          <div
            style={{
              marginTop: '0.5rem',
              padding: '0.85rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={form.createUserAccount}
                onChange={(e) => setForm({ ...form, createUserAccount: e.target.checked })}
              />
              Buat sekalian akun login Portal Penghuni (Role Tenant)
            </label>
            {form.createUserAccount && (
              <div style={{ marginTop: '0.75rem' }}>
                <Input
                  label="Password Awal Akun Penghuni"
                  type="password"
                  value={form.accountPassword}
                  onChange={(e) => setForm({ ...form, accountPassword: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  error={errors.accountPassword}
                  required
                />
              </div>
            )}
          </div>
        )}
      </form>
    </Modal>
  );
};

export default TenantFormModal;
