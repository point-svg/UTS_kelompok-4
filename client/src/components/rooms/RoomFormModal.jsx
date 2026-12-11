import React, { useEffect, useState } from 'react';
import { Button, Input, Modal, Select, Textarea } from '../common';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ROOM_TYPES = [
  { value: 'Standard', label: 'Standard' },
  { value: 'Deluxe', label: 'Deluxe' },
  { value: 'VIP', label: 'VIP' },
  { value: 'Studio', label: 'Studio' },
];

const ROOM_STATUSES = [
  { value: 'Kosong', label: 'Kosong' },
  { value: 'Terisi', label: 'Terisi' },
  { value: 'Dipesan', label: 'Dipesan' },
  { value: 'Maintenance', label: 'Maintenance' },
];

const initialForm = {
  roomNumber: '',
  property: '',
  roomType: 'Standard',
  price: '',
  floor: '1',
  areaSize: '3 x 4 m',
  facilities: 'AC, Kasur, Lemari, Meja Belajar, Wi-Fi',
  description: '',
  photoUrl: '',
  status: 'Kosong',
};

const RoomFormModal = ({ isOpen, onClose, onSaved, initialData, properties = [] }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setForm({
          roomNumber: initialData.roomNumber || '',
          property: initialData.property?._id || initialData.property || properties[0]?._id || '',
          roomType: initialData.roomType || 'Standard',
          price: String(initialData.price ?? ''),
          floor: String(initialData.floor ?? '1'),
          areaSize: initialData.areaSize || '',
          facilities: Array.isArray(initialData.facilities)
            ? initialData.facilities.join(', ')
            : initialData.facilities || '',
          description: initialData.description || '',
          photoUrl: initialData.photoUrl || '',
          status: initialData.status || 'Kosong',
        });
      } else {
        setForm({
          ...initialForm,
          property: properties[0]?._id || '',
        });
      }
      setErrors({});
    }
  }, [isOpen, initialData, properties]);

  const validate = () => {
    const nextErrors = {};
    if (!form.roomNumber.trim()) nextErrors.roomNumber = 'Nomor kamar wajib diisi.';
    if (!form.property) nextErrors.property = 'Properti wajib dipilih.';
    if (!form.price || Number(form.price) < 0) nextErrors.price = 'Harga sewa wajib valid.';
    if (!form.floor || Number(form.floor) < 1) nextErrors.floor = 'Lantai minimal 1.';
    if (!form.areaSize.trim()) nextErrors.areaSize = 'Luas kamar wajib diisi.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, photoUrl: res.data.url }));
      showToast('Foto kamar berhasil diunggah.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        floor: Number(form.floor),
        facilities: form.facilities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      };

      if (initialData?._id) {
        await api.updateRoom(initialData._id, payload);
        showToast(`Kamar ${form.roomNumber} berhasil diperbarui.`);
      } else {
        await api.createRoom(payload);
        showToast(`Kamar ${form.roomNumber} berhasil ditambahkan.`);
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
      title={initialData ? `Edit Kamar ${initialData.roomNumber}` : 'Tambah Kamar Baru'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form="room-form" disabled={submitting || uploading}>
            {submitting ? 'Menyimpan...' : initialData ? 'Simpan Perubahan' : 'Tambah Kamar'}
          </Button>
        </>
      }
    >
      <form id="room-form" onSubmit={handleSubmit}>
        <div className="form-grid-2">
          <Input
            label="Nomor Kamar"
            name="roomNumber"
            value={form.roomNumber}
            onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
            placeholder="Contoh: 101"
            error={errors.roomNumber}
            required
          />
          <Select
            label="Properti Kos"
            name="property"
            value={form.property}
            onChange={(e) => setForm({ ...form, property: e.target.value })}
            options={properties.map((p) => ({ value: p._id, label: p.name }))}
            placeholder="Pilih properti..."
            error={errors.property}
            required
          />
          <Select
            label="Tipe Kamar"
            name="roomType"
            value={form.roomType}
            onChange={(e) => setForm({ ...form, roomType: e.target.value })}
            options={ROOM_TYPES}
            required
          />
          <Select
            label="Status Kamar"
            name="status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={ROOM_STATUSES}
            required
          />
          <Input
            label="Harga Sewa / Bulan (IDR)"
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="1500000"
            error={errors.price}
            required
          />
          <div className="form-grid-2">
            <Input
              label="Lantai"
              name="floor"
              type="number"
              min="1"
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: e.target.value })}
              error={errors.floor}
              required
            />
            <Input
              label="Luas Kamar"
              name="areaSize"
              value={form.areaSize}
              onChange={(e) => setForm({ ...form, areaSize: e.target.value })}
              placeholder="3.5 x 4 m"
              error={errors.areaSize}
              required
            />
          </div>
        </div>

        <Input
          label="Fasilitas Kamar (pisahkan dengan koma)"
          name="facilities"
          value={form.facilities}
          onChange={(e) => setForm({ ...form, facilities: e.target.value })}
          placeholder="AC, Kamar Mandi Dalam, Kasur Queen, Wi-Fi"
        />

        <div className="form-grid-2">
          <Input
            label="URL Foto Kamar"
            name="photoUrl"
            value={form.photoUrl}
            onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
            placeholder="https://... atau unggah gambar"
          />
          <div className="form-group">
            <label htmlFor="room-photo-upload" className="form-label">
              Atau Unggah Foto (JPG/PNG)
            </label>
            <input
              id="room-photo-upload"
              type="file"
              accept="image/*"
              className="form-control"
              onChange={handleImageUpload}
              disabled={uploading}
            />
          </div>
        </div>

        <Textarea
          label="Deskripsi Kamar"
          name="description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Catatan kondisi kamar, arah hadap, atau keunggulan unit..."
        />
      </form>
    </Modal>
  );
};

export default RoomFormModal;
