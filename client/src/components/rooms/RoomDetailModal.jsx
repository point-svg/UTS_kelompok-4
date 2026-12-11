import React from 'react';
import { Modal, Button, StatusBadge } from '../common';
import { formatCurrencyIDR, formatDateID } from '../../utils/formatters';

const RoomDetailModal = ({ isOpen, onClose, room }) => {
  if (!room) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Detail Kamar ${room.roomNumber}`}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {room.photoUrl && (
        <img
          src={room.photoUrl}
          alt={`Kamar ${room.roomNumber}`}
          style={{
            width: '100%',
            height: 200,
            objectFit: 'cover',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1rem',
          }}
        />
      )}

      <div className="detail-kv-list">
        <div className="detail-kv-item">
          <span className="text-muted">Properti</span>
          <span className="font-semibold">{room.property?.name || '-'}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Tipe Kamar</span>
          <span className="font-semibold">{room.roomType}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Status</span>
          <StatusBadge status={room.status} />
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Harga Sewa / Bulan</span>
          <span className="font-bold text-primary">{formatCurrencyIDR(room.price)}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Lantai / Luas</span>
          <span>
            Lantai {room.floor} &bull; {room.areaSize}
          </span>
        </div>
        {room.currentTenant && (
          <div className="detail-kv-item">
            <span className="text-muted">Penghuni Saat Ini</span>
            <span className="font-semibold">
              {room.currentTenant.fullName} (Sejak {formatDateID(room.currentTenant.checkInDate)})
            </span>
          </div>
        )}
      </div>

      <div style={{ marginTop: '1rem' }}>
        <p className="form-label" style={{ marginBottom: '0.45rem' }}>
          Fasilitas
        </p>
        <div className="room-facilities">
          {(room.facilities || []).length > 0 ? (
            room.facilities.map((fac) => (
              <span key={fac} className="facility-chip">
                {fac}
              </span>
            ))
          ) : (
            <span className="text-muted">Tidak ada catatan fasilitas.</span>
          )}
        </div>
      </div>

      {room.description && (
        <div style={{ marginTop: '1rem' }}>
          <p className="form-label" style={{ marginBottom: '0.25rem' }}>
            Deskripsi
          </p>
          <p className="text-muted" style={{ fontSize: '0.88rem' }}>
            {room.description}
          </p>
        </div>
      )}
    </Modal>
  );
};

export default RoomDetailModal;
