import React, { useCallback, useEffect, useState } from 'react';
import { Building2, MapPin, Phone, Plus, Edit3, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Modal,
  Textarea,
} from '../../components/common';

const initialForm = {
  name: '',
  address: '',
  description: '',
  facilities: 'Wi-Fi, Dapur Bersama, Parkir Motor, CCTV',
  managerName: '',
  managerContact: '',
  photoUrl: '',
};

const PropertiesPage = () => {
  const { showToast } = useToast();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getProperties();
      setProperties(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (prop) => {
    setEditingItem(prop);
    setForm({
      name: prop.name || '',
      address: prop.address || '',
      description: prop.description || '',
      facilities: (prop.facilities || []).join(', '),
      managerName: prop.managerName || '',
      managerContact: prop.managerContact || '',
      photoUrl: prop.photoUrl || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim() || !form.managerContact.trim()) {
      showToast('Nama properti, alamat, dan kontak pengelola wajib diisi.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        facilities: form.facilities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      };
      if (editingItem) {
        await api.updateProperty(editingItem._id, payload);
        showToast('Properti kos berhasil diperbarui.');
      } else {
        await api.createProperty(payload);
        showToast('Properti kos baru berhasil ditambahkan.');
      }
      setModalOpen(false);
      fetchProperties();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await api.deleteProperty(deleteTarget._id);
      showToast('Properti kos berhasil dihapus.');
      setDeleteTarget(null);
      fetchProperties();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Memuat daftar properti kos..." />;
  if (error) return <ErrorState message={error} onRetry={fetchProperties} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Manajemen Properti Kos</h2>
          <p className="page-subtitle">Kelola data gedung kos, alamat, fasilitas umum, dan pengelola.</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus size={18} />
          Tambah Properti
        </Button>
      </div>

      {properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Belum Ada Properti Kos"
          description="Tambahkan properti kos pertama Anda sebelum menambahkan kamar."
          action={<Button onClick={openAddModal}>Tambah Properti</Button>}
        />
      ) : (
        <div className="cards-grid">
          {properties.map((prop) => (
            <article key={prop._id} className="room-card">
              {prop.photoUrl && (
                <img src={prop.photoUrl} alt={prop.name} className="room-card-image" />
              )}
              <div className="room-card-body">
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{prop.name}</h3>
                  <p
                    className="text-muted"
                    style={{ fontSize: '0.82rem', display: 'flex', gap: 6, marginTop: 4 }}
                  >
                    <MapPin size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{prop.address}</span>
                  </p>
                </div>

                <p className="text-muted" style={{ fontSize: '0.84rem' }}>
                  {prop.description || 'Tidak ada deskripsi.'}
                </p>

                <div className="room-facilities">
                  {(prop.facilities || []).map((fac) => (
                    <span key={fac} className="facility-chip">
                      {fac}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span className="text-muted">Total Kamar</span>
                    <span className="font-semibold">
                      {prop.stats?.totalRooms || 0} unit ({prop.stats?.occupiedRooms || 0} terisi)
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span className="text-muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Phone size={13} /> {prop.managerName}
                    </span>
                    <span className="font-semibold">{prop.managerContact}</span>
                  </div>
                  <div className="action-row">
                    <Button variant="secondary" size="sm" onClick={() => openEditModal(prop)}>
                      <Edit3 size={15} />
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(prop)}>
                      <Trash2 size={15} />
                      Hapus
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Properti Kos' : 'Tambah Properti Kos'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="property-form" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Properti'}
            </Button>
          </>
        }
      >
        <form id="property-form" onSubmit={handleSubmit}>
          <Input
            label="Nama Properti Kos"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Textarea
            label="Alamat Lengkap"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <div className="form-grid-2">
            <Input
              label="Nama Pengelola"
              value={form.managerName}
              onChange={(e) => setForm({ ...form, managerName: e.target.value })}
            />
            <Input
              label="Kontak Pengelola (HP/WA)"
              value={form.managerContact}
              onChange={(e) => setForm({ ...form, managerContact: e.target.value })}
              required
            />
          </div>
          <Input
            label="Fasilitas Umum (pisahkan dengan koma)"
            value={form.facilities}
            onChange={(e) => setForm({ ...form, facilities: e.target.value })}
          />
          <Input
            label="URL Foto Properti (Opsional)"
            value={form.photoUrl}
            onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
          />
          <Textarea
            label="Deskripsi"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Properti Kos"
        message={`Yakin ingin menghapus properti "${deleteTarget?.name}"? Properti hanya bisa dihapus jika sudah tidak memiliki kamar.`}
        loading={submitting}
      />
    </div>
  );
};

export default PropertiesPage;
