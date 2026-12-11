import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquareWarning, Plus, Eye, Trash2 } from 'lucide-react';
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
import ComplaintFormModal from '../../components/complaints/ComplaintFormModal';
import ComplaintDetailModal from '../../components/complaints/ComplaintDetailModal';
import { formatDateID } from '../../utils/formatters';

const ComplaintsPage = () => {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [compRes, tenRes] = await Promise.all([
        api.getComplaints({ search, status: statusFilter, category: categoryFilter }),
        api.getTenants({ status: 'Aktif' }),
      ]);
      setComplaints(compRes.data || []);
      setTenants(tenRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteComplaint(deleteTarget._id);
      showToast('Laporan pengaduan dihapus.');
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
      key: 'title',
      label: 'Pengaduan',
      render: (row) => (
        <div>
          <div className="font-semibold">{row.title}</div>
          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
            {row.tenant?.fullName || '-'} (Kamar {row.room?.roomNumber || '-'})
          </div>
        </div>
      ),
    },
    { key: 'category', label: 'Kategori' },
    {
      key: 'reportDate',
      label: 'Tanggal',
      render: (row) => formatDateID(row.reportDate),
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
          <Button variant="secondary" size="sm" onClick={() => setSelectedComplaint(row)}>
            <Eye size={14} />
            Tangani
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
          <h2 className="page-title">Manajemen Pengaduan Penghuni</h2>
          <p className="page-subtitle">
            Tinjau laporan keluhan fasilitas, perbarui status penanganan, dan berikan catatan.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus size={18} />
          Catat Pengaduan
        </Button>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari judul atau deskripsi..." />
          <FilterBar
            filters={[
              {
                key: 'status',
                label: 'Status',
                value: statusFilter,
                onChange: setStatusFilter,
                options: [
                  { value: 'all', label: 'Semua Status' },
                  { value: 'Baru', label: 'Baru' },
                  { value: 'Diproses', label: 'Diproses' },
                  { value: 'Selesai', label: 'Selesai' },
                  { value: 'Ditolak', label: 'Ditolak' },
                ],
              },
              {
                key: 'category',
                label: 'Kategori',
                value: categoryFilter,
                onChange: setCategoryFilter,
                options: [
                  { value: 'all', label: 'Semua Kategori' },
                  { value: 'Kerusakan fasilitas', label: 'Kerusakan fasilitas' },
                  { value: 'Air', label: 'Air' },
                  { value: 'Listrik', label: 'Listrik' },
                  { value: 'Kebersihan', label: 'Kebersihan' },
                  { value: 'Keamanan', label: 'Keamanan' },
                  { value: 'Lainnya', label: 'Lainnya' },
                ],
              },
            ]}
          />
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchData} />
        ) : complaints.length === 0 ? (
          <EmptyState icon={MessageSquareWarning} title="Tidak Ada Pengaduan" />
        ) : (
          <DataTable columns={columns} data={complaints} />
        )}
      </div>

      <ComplaintFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={fetchData}
        isManagement
        tenants={tenants}
      />

      <ComplaintDetailModal
        isOpen={Boolean(selectedComplaint)}
        onClose={() => setSelectedComplaint(null)}
        onSaved={fetchData}
        complaint={selectedComplaint}
        canManage
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Pengaduan"
        message={`Hapus laporan "${deleteTarget?.title}"?`}
        loading={deleting}
      />
    </div>
  );
};

export default ComplaintsPage;
