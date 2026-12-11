import React, { useEffect, useState } from 'react';
import { Button, Modal, Select, StatusBadge, Textarea } from '../common';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateID } from '../../utils/formatters';

const ComplaintDetailModal = ({
  isOpen,
  onClose,
  onSaved,
  complaint,
  canManage = false,
}) => {
  const { showToast } = useToast();
  const [status, setStatus] = useState('Baru');
  const [adminNotes, setAdminNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && complaint) {
      setStatus(complaint.status || 'Baru');
      setAdminNotes(complaint.adminNotes || '');
    }
  }, [isOpen, complaint]);

  if (!complaint) return null;

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.updateComplaint(complaint._id, { status, adminNotes });
      showToast('Status pengaduan berhasil diperbarui.');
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
      title={complaint.title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
          {canManage && (
            <Button type="submit" form="complaint-status-form" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Tindak Lanjut'}
            </Button>
          )}
        </>
      }
    >
      <div className="detail-kv-list" style={{ marginBottom: '1rem' }}>
        <div className="detail-kv-item">
          <span className="text-muted">Status</span>
          <StatusBadge status={complaint.status} />
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Kategori</span>
          <span className="font-semibold">{complaint.category}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Pelapor</span>
          <span>
            {complaint.tenant?.fullName || '-'} (Kamar {complaint.room?.roomNumber || '-'})
          </span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Tanggal Laporan</span>
          <span>{formatDateID(complaint.reportDate)}</span>
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <p className="form-label" style={{ marginBottom: '0.3rem' }}>
          Deskripsi Keluhan
        </p>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{complaint.description}</p>
      </div>

      {complaint.photoUrl && (
        <img
          src={complaint.photoUrl}
          alt="Foto pendukung pengaduan"
          style={{
            width: '100%',
            maxHeight: 220,
            objectFit: 'cover',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1rem',
          }}
        />
      )}

      {canManage ? (
        <form id="complaint-status-form" onSubmit={handleUpdate}>
          <Select
            label="Update Status Penanganan"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: 'Baru', label: 'Baru' },
              { value: 'Diproses', label: 'Diproses' },
              { value: 'Selesai', label: 'Selesai' },
              { value: 'Ditolak', label: 'Ditolak' },
            ]}
          />
          <Textarea
            label="Catatan Penanganan Pengelola"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Catatan progres perbaikan atau respons untuk penghuni..."
          />
        </form>
      ) : (
        complaint.adminNotes && (
          <div
            style={{
              padding: '0.85rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary-light)',
            }}
          >
            <p className="form-label" style={{ color: 'var(--color-primary)', marginBottom: 4 }}>
              Catatan Pengelola
            </p>
            <p style={{ fontSize: '0.88rem' }}>{complaint.adminNotes}</p>
          </div>
        )
      )}
    </Modal>
  );
};

export default ComplaintDetailModal;
