import React, { useCallback, useEffect, useState } from 'react';
import { BedDouble, MapPin, Phone } from 'lucide-react';
import { api } from '../../services/api';
import { EmptyState, ErrorState, LoadingState, StatusBadge } from '../../components/common';
import { formatCurrencyIDR, formatDateID } from '../../utils/formatters';

const TenantRoomPage = () => {
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchInfo = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getTenantDashboard();
      setTenant(res.data?.tenant || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInfo();
  }, [fetchInfo]);

  if (loading) return <LoadingState message="Memuat informasi kamar..." />;
  if (error) return <ErrorState message={error} onRetry={fetchInfo} />;
  if (!tenant || !tenant.room) {
    return (
      <EmptyState
        icon={BedDouble}
        title="Belum Ada Informasi Kamar"
        description="Akun penghuni Anda belum dikaitkan dengan kamar aktif."
      />
    );
  }

  const { room, property } = tenant;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Kamar Saya — Kamar {room.roomNumber}</h2>
          <p className="page-subtitle">Informasi unit kamar, fasilitas, dan kontak pengelola kos.</p>
        </div>
        <StatusBadge status={tenant.status} />
      </div>

      <div className="two-col-grid">
        <section className="card">
          {room.photoUrl && (
            <img
              src={room.photoUrl}
              alt={`Kamar ${room.roomNumber}`}
              style={{
                width: '100%',
                height: 210,
                objectFit: 'cover',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1rem',
              }}
            />
          )}
          <h3 className="card-title" style={{ marginBottom: '0.75rem' }}>
            Spesifikasi Kamar
          </h3>
          <div className="detail-kv-list">
            <div className="detail-kv-item">
              <span className="text-muted">Nomor Kamar</span>
              <span className="font-bold">{room.roomNumber}</span>
            </div>
            <div className="detail-kv-item">
              <span className="text-muted">Tipe Kamar</span>
              <span className="font-semibold">{room.roomType}</span>
            </div>
            <div className="detail-kv-item">
              <span className="text-muted">Lantai / Luas</span>
              <span>
                Lantai {room.floor} &bull; {room.areaSize}
              </span>
            </div>
            <div className="detail-kv-item">
              <span className="text-muted">Harga Sewa Bulanan</span>
              <span className="font-bold text-primary">{formatCurrencyIDR(tenant.monthlyRent)}</span>
            </div>
            <div className="detail-kv-item">
              <span className="text-muted">Tanggal Masuk</span>
              <span>{formatDateID(tenant.checkInDate)}</span>
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <p className="form-label" style={{ marginBottom: '0.4rem' }}>
              Fasilitas Kamar
            </p>
            <div className="room-facilities">
              {(room.facilities || []).map((fac) => (
                <span key={fac} className="facility-chip">
                  {fac}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="card">
          <h3 className="card-title" style={{ marginBottom: '0.75rem' }}>
            Informasi Properti Kos
          </h3>
          {property ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <div className="font-bold" style={{ fontSize: '1.05rem' }}>
                  {property.name}
                </div>
                <p className="text-muted" style={{ fontSize: '0.85rem', display: 'flex', gap: 6, marginTop: 4 }}>
                  <MapPin size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{property.address}</span>
                </p>
              </div>
              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Kontak Pengelola Kos
                </div>
                <div className="font-semibold" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                  <Phone size={15} className="text-primary" />
                  <span>
                    {property.managerName} — {property.managerContact}
                  </span>
                </div>
              </div>
              <div>
                <p className="form-label" style={{ marginBottom: '0.4rem' }}>
                  Fasilitas Umum Properti
                </p>
                <div className="room-facilities">
                  {(property.facilities || []).map((fac) => (
                    <span key={fac} className="facility-chip">
                      {fac}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted">Informasi properti belum tersedia.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default TenantRoomPage;
