import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  BedDouble,
  Users,
  Wallet,
  AlertCircle,
  CheckCircle2,
  Wrench,
  DoorOpen,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import {
  Button,
  ErrorState,
  LoadingState,
  StatCard,
  StatusBadge,
} from '../../components/common';
import IncomeExpenseChart from '../../components/dashboard/IncomeExpenseChart';
import { formatCurrencyIDR, formatDateID, formatMonthYearID } from '../../utils/formatters';

const OwnerDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getOwnerDashboard();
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

  if (loading) return <LoadingState message="Memuat statistik dashboard owner..." />;
  if (error) return <ErrorState message={error} onRetry={fetchDashboard} />;
  if (!data) return null;

  const { stats, chartSeries, recentPayments, recentComplaints } = data;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Ringkasan Bisnis Kos</h2>
          <p className="page-subtitle">
            Seluruh metrik dihitung langsung dari data operasional di MongoDB Atlas.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/owner/rooms">
            <Button variant="secondary">Kelola Kamar</Button>
          </Link>
          <Link to="/owner/finances">
            <Button>Laporan Keuangan</Button>
          </Link>
        </div>
      </div>

      <section className="stats-grid" aria-label="Statistik utama properti">
        <StatCard
          label="Total Properti"
          value={stats.totalProperties}
          subtext={`${stats.totalRooms} total kamar terdaftar`}
          icon={Building2}
          tone="primary"
        />
        <StatCard
          label="Kamar Terisi"
          value={`${stats.occupiedRooms} / ${stats.totalRooms}`}
          subtext={`Okupansi ${stats.occupancyRate}% (${stats.activeTenants} penghuni aktif)`}
          icon={CheckCircle2}
          tone="info"
        />
        <StatCard
          label="Kamar Kosong & Maintenance"
          value={`${stats.emptyRooms} Kosong`}
          subtext={`${stats.maintenanceRooms} Maintenance • ${stats.bookedRooms} Dipesan`}
          icon={DoorOpen}
          tone="warning"
        />
        <StatCard
          label="Pendapatan Bulan Ini"
          value={formatCurrencyIDR(stats.monthlyIncome)}
          subtext={`Laba bersih: ${formatCurrencyIDR(stats.netProfit)}`}
          icon={Wallet}
          tone="primary"
        />
      </section>

      <section className="stats-grid" aria-label="Statistik operasional dan tagihan">
        <StatCard
          label="Penghuni Aktif"
          value={stats.activeTenants}
          subtext="Terhubung ke unit kamar"
          icon={Users}
          tone="info"
        />
        <StatCard
          label="Tagihan Belum Lunas"
          value={stats.unpaidCount}
          subtext={`Total nilai: ${formatCurrencyIDR(stats.unpaidAmount)}`}
          icon={AlertCircle}
          tone="danger"
        />
        <StatCard
          label="Menunggu Verifikasi"
          value={stats.pendingVerificationCount}
          subtext="Bukti transfer perlu dicek"
          icon={BedDouble}
          tone="warning"
        />
        <StatCard
          label="Pengaduan Aktif"
          value={stats.openComplaints}
          subtext="Status Baru & Diproses"
          icon={Wrench}
          tone="danger"
        />
      </section>

      <div className="dashboard-split">
        <IncomeExpenseChart data={chartSeries} />

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Aktivitas Pembayaran Terbaru</h2>
            <Link to="/owner/payments" className="text-primary font-semibold" style={{ fontSize: '0.82rem' }}>
              Lihat Semua
            </Link>
          </div>
          {recentPayments.length === 0 ? (
            <p className="text-muted" style={{ fontSize: '0.86rem' }}>
              Belum ada aktivitas pembayaran.
            </p>
          ) : (
            <div className="activity-list">
              {recentPayments.map((pay) => (
                <div key={pay._id} className="activity-item">
                  <div>
                    <div className="font-semibold" style={{ fontSize: '0.88rem' }}>
                      {pay.tenant?.fullName || 'Penghuni'} (Kamar {pay.room?.roomNumber || '-'})
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {formatMonthYearID(pay.billingMonth)} &bull; {formatCurrencyIDR(pay.amount)}
                    </div>
                  </div>
                  <StatusBadge status={pay.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <h2 className="card-title">Pengaduan Terbaru dari Penghuni</h2>
          <Link to="/owner/complaints" className="text-primary font-semibold" style={{ fontSize: '0.82rem' }}>
            Kelola Pengaduan
          </Link>
        </div>
        {recentComplaints.length === 0 ? (
          <p className="text-muted" style={{ fontSize: '0.86rem' }}>
            Tidak ada pengaduan terbaru.
          </p>
        ) : (
          <div className="activity-list">
            {recentComplaints.map((item) => (
              <div key={item._id} className="activity-item">
                <div>
                  <div className="font-semibold" style={{ fontSize: '0.9rem' }}>
                    {item.title}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                    {item.tenant?.fullName || '-'} (Kamar {item.room?.roomNumber || '-'}) &bull;{' '}
                    {item.category} &bull; {formatDateID(item.reportDate)}
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default OwnerDashboardPage;
