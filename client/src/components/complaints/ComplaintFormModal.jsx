import React, { useEffect, useState } from 'react';
import { Button, Input, Modal, Select, Textarea } from '../common';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = [
  { value: 'Kerusakan fasilitas', label: 'Kerusakan fasilitas' },
  { value: 'Air', label: 'Air' },
  { value: 'Listrik', label: 'Listrik' },
  { value: 'Kebersihan', label: 'Kebersihan' },
  { value: 'Keamanan', label: 'Keamanan' },
  { value: 'Lainnya', label: 'Lainnya' },
];

const ComplaintFormModal = ({ isOpen, onClose, onSaved, isManagement = false, tenants = [] }) => {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Kerusakan fasilitas');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setCategory('Kerusakan fasilitas');
      setDescription('');
      setPhotoUrl('');
      setTenantId('');
    }
  }, [isOpen]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setPhotoUrl(res.data.url);
      showToast('Foto pendukung berhasil diunggah.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Judul dan deskripsi keluhan wajib diisi.', 'error');
      return;
    }
    if (isManagement && !tenantId) {
      showToast('Pilih penghuni pelapor.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.createComplaint({
        title,
        category,
        description,
        photoUrl,
        ...(isManagement ? { tenant: tenantId } : {}),
      });
      showToast('Laporan pengaduan berhasil dikirim.');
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
      title="Buat Pengaduan / Laporan"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form="complaint-form" disabled={submitting || uploading}>
            {submitting ? 'Mengirim...' : 'Kirim Pengaduan'}
          </Button>
        </>
      }
    >
      <form id="complaint-form" onSubmit={handleSubmit}>
        {isManagement && (
          <Select
            label="Penghuni Pelapor"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            options={tenants
              .filter((t) => t.status === 'Aktif')
              .map((t) => ({
                value: t._id,
                label: `${t.fullName} (Kamar ${t.room?.roomNumber || '-'})`,
              }))}
            placeholder="Pilih penghuni..."
            required
          />
        )}

        <Input
          label="Judul Laporan"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh: Keran kamar mandi bocor"
          required
        />

        <Select
          label="Kategori Pengaduan"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={CATEGORIES}
          required
        />

        <Textarea
          label="Deskripsi Detail"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan kondisi dan lokasi keluhan agar segera ditangani..."
          required
        />

        <div className="form-group">
          <label htmlFor="complaint-photo" className="form-label">
            Foto Pendukung (Opsional)
          </label>
          <input
            id="complaint-photo"
            type="file"
            accept="image/*"
            className="form-control"
            onChange={handleUpload}
            disabled={uploading}
          />
        </div>
      </form>
    </Modal>
  );
};

export default ComplaintFormModal;
