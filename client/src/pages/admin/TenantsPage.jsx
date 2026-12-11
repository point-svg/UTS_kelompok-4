import React, { useCallback, useEffect, useState } from 'react';
import { Users, Plus, Eye, Edit3, Trash2 } from 'lucide-react';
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
import TenantFormModal from '../../components/tenants/TenantFormModal';
import TenantDetailModal from '../../components/tenants/TenantDetailModal';
import { formatCurrencyIDR, formatDateID } from '../../utils/formatters';

const TenantsPage = () => {
  const { showToast } = useToast();
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const [detailTenant, setDetailTenant] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tenantsRes, roomsRes] = await Promise.all([
        api.getTenants({ search, status: statusFilter }),
        api.getRooms({ limit: 100 }),
      ]);
      setTenants(tenantsRes.data || []);
      setRooms(roomsRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteTenant(deleteTarget._id);
      showToast(`Data penghuni ${deleteTarget.fullName} dihapus.`);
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
      key: 'fullName',
      label: 'Penghuni',
      render: (row) => (
        <div>
          <div className="font-semibold">{row.fullName}</div>
          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
            {row.email} &bull; {row.phone}
          </div>
        </div>
      ),
    },
    {
      key: 'room',
      label: 'Kamar',
      render: (row) =>
        row.room ? `Kamar ${row.room.roomNumber} (${row.room.roomType})` : 'Belum ada kamar',
    },
    {
      key: 'monthlyRent',
      label: 'Sewa / Bulan',
      render: (row) => <span className="font-semibold">{formatCurrencyIDR(row.monthlyRent)}</span>,
    },
    {
      key: 'checkInDate',
      label: 'Tanggal Masuk',
      render: (row) => formatDateID(row.checkInDate),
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
          <Button variant="ghost" size="sm" onClick={() => setDetailTenant(row)} title="Detail">
            <Eye size={14} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setEditingTenant(row);
              setFormOpen(true);
            }}
          >
            <Edit3 size={14} />
            Edit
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
          <h2 className="page-title">Manajemen Penghuni</h2>
          <p className="page-subtitle">
            Kelola data penghuni kos, penempatan kamar, status sewa, dan riwayat hunian.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingTenant(null);
            setFormOpen(true);
          }}
        >
          <Plus size={18} />
          Tambah Penghuni
        </Button>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, email, telepon, atau no. identitas..."
          />
          <FilterBar
            filters={[
              {
                key: 'status',
                label: 'Status Penghuni',
                value: statusFilter,
                onChange: setStatusFilter,
                options: [
                  { value: 'all', label: 'Semua Status' },
                  { value: 'Aktif', label: 'Aktif' },
                  { value: 'Menunggu', label: 'Menunggu' },
                  { value: 'Keluar', label: 'Keluar' },
                ],
              },
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Memuat data penghuni..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchData} />
        ) : tenants.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Belum Ada Data Penghuni"
            action={
              <Button
                onClick={() => {
                  setEditingTenant(null);
                  setFormOpen(true);
                }}
              >
                Tambah Penghuni
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            data={tenants}
            renderMobileCard={(row) => (
              <>
                <div className="mobile-data-row">
                  <div>
                    <div className="font-bold">{row.fullName}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {row.phone}
                    </div>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <div className="mobile-data-row">
                  <span className="mobile-data-label">Kamar</span>
                  <span className="font-semibold">
                    {row.room ? `Kamar ${row.room.roomNumber}` : '-'}
                  </span>
                </div>
                <div className="mobile-data-row">
                  <span className="mobile-data-label">Sewa / Bulan</span>
                  <span className="font-semibold text-primary">
                    {formatCurrencyIDR(row.monthlyRent)}
                  </span>
                </div>
                <div className="action-row" style={{ paddingTop: '0.35rem' }}>
                  <Button variant="ghost" size="sm" onClick={() => setDetailTenant(row)}>
                    <Eye size={14} /> Detail
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditingTenant(row);
                      setFormOpen(true);
                    }}
                  >
                    <Edit3 size={14} /> Edit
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

      <TenantFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={fetchData}
        initialData={editingTenant}
        rooms={rooms}
      />

      <TenantDetailModal
        isOpen={Boolean(detailTenant)}
        onClose={() => setDetailTenant(null)}
        tenant={detailTenant}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Data Penghuni"
        message={`Yakin ingin menghapus data penghuni "${deleteTarget?.fullName}"? Kamar yang ditempati akan otomatis berstatus Kosong.`}
        loading={deleting}
      />
    </div>
  );
};

export default TenantsPage;
