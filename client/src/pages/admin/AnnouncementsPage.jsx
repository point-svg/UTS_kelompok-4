import React, { useCallback, useEffect, useState } from 'react';
import { Megaphone, Plus, Edit3, Trash2, Pin } from 'lucide-react';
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
  Select,
  StatusBadge,
  Textarea,
} from '../../components/common';
import { formatDateID } from '../../utils/formatters';

const initialForm = {
  title: '',
  content: '',
  targetRole: 'all',
  isPinned: false,
};

const AnnouncementsPage = () => {
  const { showToast } = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAnnouncements();
      setAnnouncements(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const openAdd = () => {
    setEditingItem(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || '',
      content: item.content || '',
      targetRole: item.targetRole || 'all',
      isPinned: Boolean(item.isPinned),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      showToast('Judul dan isi pengumuman wajib diisi.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (editingItem) {
        await api.updateAnnouncement(editingItem._id, form);
        showToast('Pengumuman berhasil diperbarui.');
      } else {
        await api.createAnnouncement(form);
        showToast('Pengumuman berhasil dipublikasikan.');
      }
      setModalOpen(false);
      fetchAnnouncements();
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
      await api.deleteAnnouncement(deleteTarget._id);
      showToast('Pengumuman dihapus.');
      setDeleteTarget(null);
      fetchAnnouncements();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Memuat pengumuman..." />;
  if (error) return <ErrorState message={error} onRetry={fetchAnnouncements} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Papan Pengumuman Kos</h2>
          <p className="page-subtitle">
            Publikasikan informasi penting untuk penghuni maupun tim pengelola kos.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={18} />
          Buat Pengumuman
        </Button>
      </div>

      {announcements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="Belum Ada Pengumuman"
          action={<Button onClick={openAdd}>Buat Pengumuman</Button>}
        />
      ) : (
        <div className="two-col-grid">
          {announcements.map((item) => (
            <article key={item._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {item.isPinned && <Pin size={15} className="text-primary" />}
                  {item.title}
                </h3>
                <StatusBadge
                  status={
                    item.targetRole === 'all'
                      ? 'Semua'
                      : item.targetRole === 'tenant'
                      ? 'Penghuni'
                      : 'Admin'
                  }
                  variant={item.targetRole === 'tenant' ? 'info' : 'neutral'}
                />
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--color-text)', lineHeight: 1.6 }}>
                {item.content}
              </p>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--color-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Dipublikasikan {formatDateID(item.publishedAt)} &bull; {item.createdBy?.name || 'Pengelola'}
                </span>
                <div className="action-row">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(item)}>
                    <Edit3 size={14} /> Edit
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleteTarget(item)}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="announcement-form" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Publikasikan'}
            </Button>
          </>
        }
      >
        <form id="announcement-form" onSubmit={handleSubmit}>
          <Input
            label="Judul Pengumuman"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <Select
            label="Target Penerima"
            value={form.targetRole}
            onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
            options={[
              { value: 'all', label: 'Semua Pengguna (Admin & Penghuni)' },
              { value: 'tenant', label: 'Khusus Penghuni Kos' },
              { value: 'admin', label: 'Internal Admin Kos' },
            ]}
          />
          <Textarea
            label="Isi Pengumuman"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            required
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
            <input
              type="checkbox"
              checked={form.isPinned}
              onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
            />
            Sematkan di bagian atas papan pengumuman
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Pengumuman"
        message={`Hapus pengumuman "${deleteTarget?.title}"?`}
        loading={submitting}
      />
    </div>
  );
};

export default AnnouncementsPage;
