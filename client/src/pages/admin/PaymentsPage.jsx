import React, { useCallback, useEffect, useState } from 'react';
import { CreditCard, Plus, CheckSquare, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  FilterBar,
  LoadingState,
  SearchBar,
  StatusBadge,
} from '../../components/common';
import PaymentFormModal from '../../components/payments/PaymentFormModal';
import VerifyPaymentModal from '../../components/payments/VerifyPaymentModal';
import { formatCurrencyIDR, formatDateID, formatMonthYearID } from '../../utils/formatters';

const PaymentsPage = () => {
  const { showToast } = useToast();
  const [payments, setPayments] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [billingMonth, setBillingMonth] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [payRes, tenRes] = await Promise.all([
        api.getPayments({ search, status: statusFilter, billingMonth }),
        api.getTenants({ status: 'Aktif' }),
      ]);
      setPayments(payRes.data || []);
      setTenants(tenRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, billingMonth]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deletePayment(deleteTarget._id);
      showToast('Data tagihan berhasil dihapus.');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'tenant',
      label: 'Penghuni',
      render: (row) => (
        <div>
          <div className="font-semibold">{row.tenant?.fullName || '-'}</div>
          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
            Kamar {row.room?.roomNumber || '-'} ({row.room?.roomType || '-'})
          </div>
        </div>
      ),
    },
    {
      key: 'billingMonth',
      label: 'Periode',
      render: (row) => formatMonthYearID(row.billingMonth),
    },
    {
      key: 'amount',
      label: 'Nominal',
      render: (row) => <span className="font-semibold">{formatCurrencyIDR(row.amount)}</span>,
    },
    {
      key: 'dueDate',
      label: 'Jatuh Tempo',
      render: (row) => formatDateID(row.dueDate),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="action-row">
          <Button variant="secondary" size="sm" onClick={() => setVerifyTarget(row)}>
            <CheckSquare size={14} />
            {row.status === 'Lunas' ? 'Detail' : 'Verifikasi'}
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteTarget(row)}>
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Tagihan &amp; Verifikasi Pembayaran</h2>
          <p className="page-subtitle">
            Buat tagihan bulanan dan verifikasi bukti transfer dari penghuni (pencatatan manual).
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus size={18} />
          Buat Tagihan
        </Button>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari nama penghuni atau nomor kamar..."
          />
          <FilterBar
            filters={[
              {
                key: 'status',
                label: 'Status Pembayaran',
                value: statusFilter,
                onChange: setStatusFilter,
                options: [
                  { value: 'all', label: 'Semua Status' },
                  { value: 'Menunggu verifikasi', label: 'Menunggu verifikasi' },
                  { value: 'Belum dibayar', label: 'Belum dibayar' },
                  { value: 'Terlambat', label: 'Terlambat' },
                  { value: 'Lunas', label: 'Lunas' },
                  { value: 'Ditolak', label: 'Ditolak' },
                ],
              },
            ]}
          >
            <input
              type="month"
              className="form-control"
              value={billingMonth}
              onChange={(e) => setBillingMonth(e.target.value)}
              aria-label="Filter periode tagihan"
              style={{ width: 'auto' }}
            />
            {billingMonth && (
              <Button variant="ghost" size="sm" onClick={() => setBillingMonth('')}>
                Reset
              </Button>
            )}
          </FilterBar>
        </div>

        {loading ? (
          <LoadingState message="Memuat data pembayaran..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchData} />
        ) : payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="Belum Ada Data Tagihan"
            action={<Button onClick={() => setCreateOpen(true)}>Buat Tagihan Bulanan</Button>}
          />
        ) : (
          <DataTable
            columns={columns}
            data={payments}
            renderMobileCard={(row) => (
              <>
                <div className="mobile-data-row">
                  <div>
                    <div className="font-bold">{row.tenant?.fullName || '-'}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      Kamar {row.room?.roomNumber || '-'} &bull; {formatMonthYearID(row.billingMonth)}
                    </div>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <div className="mobile-data-row">
                  <span className="mobile-data-label">Nominal</span>
                  <span className="font-bold text-primary">{formatCurrencyIDR(row.amount)}</span>
                </div>
                <div className="action-row" style={{ paddingTop: '0.35rem' }}>
                  <Button variant="secondary" size="sm" onClick={() => setVerifyTarget(row)}>
                    <CheckSquare size={14} />
                    {row.status === 'Lunas' ? 'Detail' : 'Verifikasi'}
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleteTarget(row)}>
                    <Trash2 size={14} /> Hapus
                  </Button>
                </div>
              </>
            )}
          />
        )}
      </div>

      <PaymentFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={fetchData}
        tenants={tenants}
      />

      <VerifyPaymentModal
        isOpen={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        onSaved={fetchData}
        payment={verifyTarget}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Tagihan"
        message={`Hapus tagihan ${deleteTarget?.tenant?.fullName} periode ${deleteTarget?.billingMonth}?`}
        loading={deleting}
      />
    </div>
  );
};

export default PaymentsPage;
