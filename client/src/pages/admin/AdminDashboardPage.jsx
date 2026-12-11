import React, { useCallback, useEffect, useState } from 'react';
import { BedDouble, Users, CreditCard, MessageSquareWarning, CheckCircle2, DoorOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Button, ErrorState, LoadingState, StatCard, StatusBadge } from '../../components/common';
import { formatCurrencyIDR, formatDateID, formatMonthYearID } from '../../utils/formatters';

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminDashboard();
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

  if (loading) return <LoadingState message="Memuat dashboard operasional..." />;
  if (error) return <ErrorState message={error} onRetry={fetchDashboard} />;
  if (!data) return null;

  const { stats, recentPayments, recentComplaints } = data;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard Operasional Admin</h2>
          <p className="page-subtitle">
            Pantau status kamar, verifikasi pembayaran penghuni, dan tindak lanjut pengaduan.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/admin/rooms">
            <Button variant="secondary">Kelola Kamar</Button>
          </Link>
          <Link to="/admin/payments">
            <Button>Verifikasi Pembayaran</Button>
          </Link>
        </div>
      </div>

      <section className="stats-grid">
        <StatCard
          label="Total Kamar"
          value={stats.totalRooms}
          subtext={`${stats.occupiedRooms} terisi (${stats.occupancyRate}%)`}
          icon={BedDouble}
          tone="primary"
        />
        <StatCard
          label="Kamar Siap Huni"
          value={stats.emptyRooms}
          subtext={`${stats.maintenanceRooms} maintenance • ${stats.bookedRooms} dipesan`}
          icon={DoorOpen}
          tone="info"
        />
        <StatCard
          label="Perlu Verifikasi Bayar"
          value={stats.pendingVerificationCount}
          subtext={`${stats.unpaidCount} total tagihan belum lunas`}
          icon={CreditCard}
          tone="warning"
        />
        <StatCard
          label="Pengaduan Aktif"
          value={stats.openComplaints}
          subtext={`${stats.activeTenants} penghuni aktif`}
          icon={MessageSquareWarning}
          tone="danger"
        />
      </section>

      <div className="two-col-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Pembayaran Terbaru</h2>
            <Link to="/admin/payments" className="text-primary font-semibold" style={{ fontSize: '0.82rem' }}>
              Lihat Semua
            </Link>
          </div>
          <div className="activity-list">
            {recentPayments.map((pay) => (
              <div key={pay._id} className="activity-item">
                <div>
                  <div className="font-semibold" style={{ fontSize: '0.88rem' }}>
                    {pay.tenant?.fullName || '-'} &bull; Kamar {pay.room?.roomNumber || '-'}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                    {formatMonthYearID(pay.billingMonth)} &bull; {formatCurrencyIDR(pay.amount)}
                  </div>
                </div>
                <StatusBadge status={pay.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Pengaduan Masuk</h2>
            <Link to="/admin/complaints" className="text-primary font-semibold" style={{ fontSize: '0.82rem' }}>
              Tangani
            </Link>
          </div>
          <div className="activity-list">
            {recentComplaints.map((comp) => (
              <div key={comp._id} className="activity-item">
                <div>
                  <div className="font-semibold" style={{ fontSize: '0.88rem' }}>
                    {comp.title}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                    Kamar {comp.room?.roomNumber || '-'} &bull; {comp.category} &bull;{' '}
                    {formatDateID(comp.reportDate)}
                  </div>
                </div>
                <StatusBadge status={comp.status} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
