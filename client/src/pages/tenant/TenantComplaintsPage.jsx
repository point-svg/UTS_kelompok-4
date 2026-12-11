import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquareWarning, Plus, Eye } from 'lucide-react';
import { api } from '../../services/api';
import {
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../../components/common';
import ComplaintFormModal from '../../components/complaints/ComplaintFormModal';
import ComplaintDetailModal from '../../components/complaints/ComplaintDetailModal';
import { formatDateID } from '../../utils/formatters';

const TenantComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getComplaints();
      setComplaints(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const columns = [
    { key: 'title', label: 'Judul Laporan', render: (row) => <span className="font-semibold">{row.title}</span> },
    { key: 'category', label: 'Kategori' },
    { key: 'reportDate', label: 'Tanggal', render: (row) => formatDateID(row.reportDate) },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <Button variant="secondary" size="sm" onClick={() => setDetailTarget(row)}>
          <Eye size={14} /> Detail
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Pengaduan Saya</h2>
          <p className="page-subtitle">Laporkan kerusakan fasilitas atau kendala di kamar kos Anda.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus size={18} />
          Buat Pengaduan
        </Button>
      </div>

      <div className="card">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchComplaints} />
        ) : complaints.length === 0 ? (
          <EmptyState
            icon={MessageSquareWarning}
            title="Belum Ada Pengaduan"
            description="Jika ada fasilitas yang rusak atau perlu perbaikan, kirim laporan di sini."
            action={<Button onClick={() => setCreateOpen(true)}>Buat Pengaduan</Button>}
          />
        ) : (
          <DataTable columns={columns} data={complaints} />
        )}
      </div>

      <ComplaintFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={fetchComplaints}
      />

      <ComplaintDetailModal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        onSaved={fetchComplaints}
        complaint={detailTarget}
      />
    </div>
  );
};

export default TenantComplaintsPage;
