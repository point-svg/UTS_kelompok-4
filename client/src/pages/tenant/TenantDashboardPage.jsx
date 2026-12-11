import React, { useCallback, useEffect, useState } from 'react';
import { BedDouble, CreditCard, MessageSquareWarning, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Button,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../../components/common';
import UploadProofModal from '../../components/payments/UploadProofModal';
import ComplaintFormModal from '../../components/complaints/ComplaintFormModal';
import { formatCurrencyIDR, formatDateID, formatMonthYearID } from '../../utils/formatters';

const TenantDashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [payModalBill, setPayModalBill] = useState(null);
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getTenantDashboard();
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) return <LoadingState message="Memuat beranda penghuni..." />;
  if (error) return <ErrorState message={error} onRetry={fetchDashboard} />;
  if (!data) return null;

  const { tenant, currentBill, unpaidBills, recentComplaints, announcements } = data;
  const activePayTarget = unpaidBills[0] || currentBill;

  return (
    <div>
      <section className="tenant-hero">
        <p style={{ fontSize: '0.85rem', opacity: 0.9 }}>Halo, Penghuni Kos</p>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: 2 }}>
          Selamat datang, {user?.name}!
        </h2>
        <p style={{ fontSize: '0.88rem', opacity: 0.92, marginTop: 6 }}>
          {tenant?.room
            ? `${tenant.property?.name || 'KosControl'} • Kamar ${tenant.room.roomNumber} (${tenant.room.roomType})`
            : 'Akun Anda belum terhubung dengan nomor kamar. Hubungi pengelola kos.'}
        </p>

        <div className="tenant-quick-actions">
          <button
            type="button"
            className="tenant-quick-btn"
            onClick={() => {
              if (activePayTarget) setPayModalBill(activePayTarget);
            }}
            disabled={!activePayTarget || activePayTarget.status === 'Lunas'}
          >
            <CreditCard size={18} />
            <span>
              {activePayTarget && activePayTarget.status !== 'Lunas'
                ? 'Bayar Tagihan'
                : 'Tagihan Lunas'}
            </span>
          </button>

          <button
            type="button"
            className="tenant-quick-btn"
            onClick={() => setComplaintModalOpen(true)}
            disabled={!tenant}
          >
            <MessageSquareWarning size={18} />
            <span>Lapor Keluhan</span>
          </button>
        </div>
      </section>

      <div className="two-col-grid" style={{ marginBottom: '1.15rem' }}>
        <section className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={18} className="text-primary" />
              Tagihan Bulan Ini
            </h3>
            <Link to="/tenant/payments" className="text-primary font-semibold" style={{ fontSize: '0.82rem' }}>
              Riwayat Bayar
            </Link>
          </div>
          {currentBill ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-muted" style={{ fontSize: '0.86rem' }}>
                  {formatMonthYearID(currentBill.billingMonth)}
                </span>
                <StatusBadge status={currentBill.status} />
              </div>
              <div className="font-bold text-primary" style={{ fontSize: '1.45rem' }}>
                {formatCurrencyIDR(currentBill.amount)}
              </div>
              <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                Jatuh tempo: {formatDateID(currentBill.dueDate)}
              </div>
              {currentBill.status !== 'Lunas' && (
                <Button
                  fullWidth
                  onClick={() => setPayModalBill(currentBill)}
                  style={{ marginTop: '0.35rem' }}
                >
                  {currentBill.status === 'Menunggu verifikasi'
                    ? 'Perbarui Bukti Transfer'
                    : 'Upload Bukti Transfer'}
                </Button>
              )}
            </div>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              Belum ada tagihan tercatat.
            </p>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BedDouble size={18} className="text-primary" />
              Informasi Kamar Saya
            </h3>
            <Link to="/tenant/room" className="text-primary font-semibold" style={{ fontSize: '0.82rem' }}>
              Detail Kamar
            </Link>
          </div>
          {tenant?.room ? (
            <div className="detail-kv-list">
              <div className="detail-kv-item">
                <span className="text-muted">Nomor / Tipe</span>
                <span className="font-semibold">
                  Kamar {tenant.room.roomNumber} ({tenant.room.roomType})
                </span>
              </div>
              <div className="detail-kv-item">
                <span className="text-muted">Lantai / Luas</span>
                <span>
                  Lantai {tenant.room.floor} &bull; {tenant.room.areaSize}
                </span>
              </div>
              <div className="detail-kv-item">
                <span className="text-muted">Tarif Sewa</span>
                <span className="font-bold text-primary">{formatCurrencyIDR(tenant.monthlyRent)}</span>
              </div>
            </div>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              Data kamar belum ditetapkan.
            </p>
          )}
        </section>
      </div>

      <div className="two-col-grid">
        <section className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Megaphone size={18} className="text-primary" />
              Pengumuman Terbaru
            </h3>
            <Link to="/tenant/announcements" className="text-primary font-semibold" style={{ fontSize: '0.82rem' }}>
              Semua
            </Link>
          </div>
          {announcements.length === 0 ? (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              Belum ada pengumuman terbaru.
            </p>
          ) : (
            <div className="activity-list">
              {announcements.slice(0, 3).map((item) => (
                <div key={item._id} className="activity-item">
                  <div>
                    <div className="font-semibold" style={{ fontSize: '0.9rem' }}>
                      {item.title}
                    </div>
                    <p className="text-muted" style={{ fontSize: '0.82rem', marginTop: 2 }}>
                      {item.content.slice(0, 110)}
                      {item.content.length > 110 ? '...' : ''}
                    </p>
                    <div className="text-muted" style={{ fontSize: '0.74rem', marginTop: 4 }}>
                      {formatDateID(item.publishedAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquareWarning size={18} className="text-primary" />
              Pengaduan Terakhir Saya
            </h3>
            <Link to="/tenant/complaints" className="text-primary font-semibold" style={{ fontSize: '0.82rem' }}>
              Semua
            </Link>
          </div>
          {recentComplaints.length === 0 ? (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              Anda belum pernah mengirim pengaduan.
            </p>
          ) : (
            <div className="activity-list">
              {recentComplaints.slice(0, 3).map((comp) => (
                <div key={comp._id} className="activity-item">
                  <div>
                    <div className="font-semibold" style={{ fontSize: '0.9rem' }}>
                      {comp.title}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {comp.category} &bull; {formatDateID(comp.reportDate)}
                    </div>
                  </div>
                  <StatusBadge status={comp.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <UploadProofModal
        isOpen={Boolean(payModalBill)}
        onClose={() => setPayModalBill(null)}
        onSaved={fetchDashboard}
        payment={payModalBill}
      />

      <ComplaintFormModal
        isOpen={complaintModalOpen}
        onClose={() => setComplaintModalOpen(false)}
        onSaved={fetchDashboard}
      />
    </div>
  );
};

export default TenantDashboardPage;
