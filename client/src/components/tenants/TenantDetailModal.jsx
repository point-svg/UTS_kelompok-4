import React from 'react';
import { Modal, Button, StatusBadge } from '../common';
import { formatCurrencyIDR, formatDateID } from '../../utils/formatters';

const TenantDetailModal = ({ isOpen, onClose, tenant }) => {
  if (!tenant) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Detail Penghuni: ${tenant.fullName}`}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="detail-kv-list">
        <div className="detail-kv-item">
          <span className="text-muted">Status</span>
          <StatusBadge status={tenant.status} />
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Email</span>
          <span>{tenant.email}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Telepon</span>
          <span>{tenant.phone}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">No. Identitas (Demo)</span>
          <span>{tenant.identityNumber}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Kamar Saat Ini</span>
          <span className="font-semibold">
            {tenant.room ? `Kamar ${tenant.room.roomNumber} (${tenant.room.roomType})` : 'Tidak ada'}
          </span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Harga Sewa / Bulan</span>
          <span className="font-bold text-primary">{formatCurrencyIDR(tenant.monthlyRent)}</span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Tanggal Masuk / Keluar</span>
          <span>
            {formatDateID(tenant.checkInDate)} — {formatDateID(tenant.checkOutDate)}
          </span>
        </div>
        <div className="detail-kv-item">
          <span className="text-muted">Kontak Darurat</span>
          <span>{tenant.emergencyContact || '-'}</span>
        </div>
      </div>

      <div style={{ marginTop: '1.15rem' }}>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          Riwayat Sewa Kamar
        </h3>
        {(tenant.rentalHistory || []).length === 0 ? (
          <p className="text-muted" style={{ fontSize: '0.84rem' }}>
            Belum ada catatan riwayat sewa.
          </p>
        ) : (
          <div className="activity-list">
            {tenant.rentalHistory.map((hist, idx) => (
              <div key={`${hist.roomNumber}-${idx}`} className="activity-item">
                <div>
                  <div className="font-semibold" style={{ fontSize: '0.86rem' }}>
                    Kamar {hist.roomNumber} {hist.propertyName ? `(${hist.propertyName})` : ''}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                    {formatDateID(hist.checkInDate)} s.d.{' '}
                    {hist.checkOutDate ? formatDateID(hist.checkOutDate) : 'Sekarang'}
                  </div>
                  {hist.notes && (
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                      {hist.notes}
                    </div>
                  )}
                </div>
                <span className="font-semibold" style={{ fontSize: '0.84rem' }}>
                  {formatCurrencyIDR(hist.monthlyRent)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default TenantDetailModal;
