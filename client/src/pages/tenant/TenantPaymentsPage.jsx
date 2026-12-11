import React, { useCallback, useEffect, useState } from 'react';
import { CreditCard, Upload } from 'lucide-react';
import { api } from '../../services/api';
import {
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../../components/common';
import UploadProofModal from '../../components/payments/UploadProofModal';
import { formatCurrencyIDR, formatDateID, formatMonthYearID } from '../../utils/formatters';

const TenantPaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getPayments();
      setPayments(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const columns = [
    {
      key: 'billingMonth',
      label: 'Periode',
      render: (row) => (
        <div>
          <div className="font-semibold">{formatMonthYearID(row.billingMonth)}</div>
          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
            Kamar {row.room?.roomNumber || '-'}
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Nominal',
      render: (row) => <span className="font-bold text-primary">{formatCurrencyIDR(row.amount)}</span>,
    },
    {
      key: 'dueDate',
      label: 'Jatuh Tempo',
      render: (row) => formatDateID(row.dueDate),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <div>
          <StatusBadge status={row.status} />
          {row.status === 'Ditolak' && row.rejectionReason && (
            <div className="text-danger" style={{ fontSize: '0.75rem', marginTop: 4 }}>
              Alasan: {row.rejectionReason}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) =>
        row.status === 'Lunas' ? (
          <span className="text-muted" style={{ fontSize: '0.82rem' }}>
            Lunas {formatDateID(row.paidAt)}
          </span>
        ) : (
          <Button size="sm" onClick={() => setSelectedPayment(row)}>
            <Upload size={14} />
            {row.status === 'Menunggu verifikasi' ? 'Ubah Bukti' : 'Bayar / Upload'}
          </Button>
        ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Tagihan &amp; Riwayat Pembayaran</h2>
          <p className="page-subtitle">
            Lihat rincian tagihan bulanan Anda dan unggah bukti transfer untuk diverifikasi admin.
          </p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingState message="Memuat daftar tagihan Anda..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchPayments} />
        ) : payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="Belum Ada Tagihan"
            description="Tagihan bulanan sewa kamar Anda akan muncul di sini."
          />
        ) : (
          <DataTable
            columns={columns}
            data={payments}
            renderMobileCard={(row) => (
              <>
                <div className="mobile-data-row">
                  <div className="font-bold">{formatMonthYearID(row.billingMonth)}</div>
                  <StatusBadge status={row.status} />
                </div>
                <div className="mobile-data-row">
                  <span className="mobile-data-label">Nominal</span>
                  <span className="font-bold text-primary">{formatCurrencyIDR(row.amount)}</span>
                </div>
                <div className="mobile-data-row">
                  <span className="mobile-data-label">Jatuh Tempo</span>
                  <span>{formatDateID(row.dueDate)}</span>
                </div>
                {row.status === 'Ditolak' && row.rejectionReason && (
                  <p className="text-danger" style={{ fontSize: '0.78rem' }}>
                    Alasan ditolak: {row.rejectionReason}
                  </p>
                )}
                {row.status !== 'Lunas' && (
                  <Button fullWidth size="sm" onClick={() => setSelectedPayment(row)}>
                    <Upload size={14} />
                    {row.status === 'Menunggu verifikasi' ? 'Perbarui Bukti Transfer' : 'Upload Bukti Transfer'}
                  </Button>
                )}
              </>
            )}
          />
        )}
      </div>

      <UploadProofModal
        isOpen={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        onSaved={fetchPayments}
        payment={selectedPayment}
      />
    </div>
  );
};

export default TenantPaymentsPage;
