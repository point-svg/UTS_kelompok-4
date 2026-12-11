import React, { useCallback, useEffect, useState } from 'react';
import {
  BedDouble,
  Plus,
  Eye,
  Edit3,
  Trash2,
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';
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
  Pagination,
  SearchBar,
  StatusBadge,
} from '../../components/common';
import RoomFormModal from '../../components/rooms/RoomFormModal';
import RoomDetailModal from '../../components/rooms/RoomDetailModal';
import { formatCurrencyIDR } from '../../utils/formatters';
import { getUiPreferences, saveUiPreference } from '../../utils/storage';

const RoomsPage = () => {
  const { showToast } = useToast();

  const [rooms, setRooms] = useState([]);
  const [properties, setProperties] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOption, setSortOption] = useState('roomNumber:asc');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState(() => getUiPreferences().roomViewMode || 'table');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [detailRoom, setDetailRoom] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sortBy, sortOrder] = sortOption.split(':');
      const [roomsRes, propsRes] = await Promise.all([
        api.getRooms({
          search,
          status: statusFilter,
          roomType: typeFilter,
          sortBy,
          sortOrder,
          page,
          limit: 9,
        }),
        api.getProperties(),
      ]);
      setRooms(roomsRes.data || []);
      setMeta(roomsRes.meta || { total: 0, page: 1, totalPages: 1 });
      setProperties(propsRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, typeFilter, sortOption, page]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleViewChange = (mode) => {
    setViewMode(mode);
    saveUiPreference('roomViewMode', mode);
  };

  const openDetail = async (room) => {
    try {
      const res = await api.getRoomById(room._id);
      setDetailRoom(res.data);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteRoom(deleteTarget._id);
      showToast(`Kamar ${deleteTarget.roomNumber} berhasil dihapus.`);
      setDeleteTarget(null);
      fetchRooms();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'roomNumber',
      label: 'Kamar',
      render: (row) => (
        <div>
          <div className="font-bold">Kamar {row.roomNumber}</div>
          <div className="text-muted" style={{ fontSize: '0.76rem' }}>
            {row.property?.name || '-'} &bull; Lt. {row.floor}
          </div>
        </div>
      ),
    },
    { key: 'roomType', label: 'Tipe' },
    { key: 'areaSize', label: 'Luas' },
    {
      key: 'price',
      label: 'Harga / Bulan',
      render: (row) => <span className="font-semibold text-primary">{formatCurrencyIDR(row.price)}</span>,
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
          <Button variant="ghost" size="sm" onClick={() => openDetail(row)} title="Detail">
            <Eye size={15} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setEditingRoom(row);
              setFormOpen(true);
            }}
          >
            <Edit3 size={14} />
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteTarget(row)}>
            <Trash2 size={14} />
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Manajemen Kamar Kos</h2>
          <p className="page-subtitle">
            Kelola seluruh unit kamar, tarif sewa, fasilitas, dan ketersediaan hunian.
          </p>
        </div>
        <div className="page-actions">
          <Button
            variant={viewMode === 'table' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleViewChange('table')}
          >
            <TableIcon size={15} />
            Tabel
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleViewChange('grid')}
          >
            <LayoutGrid size={15} />
            Kartu
          </Button>
          <Button
            onClick={() => {
              setEditingRoom(null);
              setFormOpen(true);
            }}
          >
            <Plus size={18} />
            Tambah Kamar
          </Button>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Cari nomor kamar, tipe, atau deskripsi..."
          />
          <FilterBar
            filters={[
              {
                key: 'status',
                label: 'Filter Status',
                value: statusFilter,
                onChange: (val) => {
                  setStatusFilter(val);
                  setPage(1);
                },
                options: [
                  { value: 'all', label: 'Semua Status' },
                  { value: 'Kosong', label: 'Kosong' },
                  { value: 'Terisi', label: 'Terisi' },
                  { value: 'Dipesan', label: 'Dipesan' },
                  { value: 'Maintenance', label: 'Maintenance' },
                ],
              },
              {
                key: 'roomType',
                label: 'Filter Tipe',
                value: typeFilter,
                onChange: (val) => {
                  setTypeFilter(val);
                  setPage(1);
                },
                options: [
                  { value: 'all', label: 'Semua Tipe' },
                  { value: 'Standard', label: 'Standard' },
                  { value: 'Deluxe', label: 'Deluxe' },
                  { value: 'VIP', label: 'VIP' },
                  { value: 'Studio', label: 'Studio' },
                ],
              },
              {
                key: 'sort',
                label: 'Urutkan',
                value: sortOption,
                onChange: setSortOption,
                options: [
                  { value: 'roomNumber:asc', label: 'No. Kamar (A-Z)' },
                  { value: 'roomNumber:desc', label: 'No. Kamar (Z-A)' },
                  { value: 'price:asc', label: 'Harga Termurah' },
                  { value: 'price:desc', label: 'Harga Termahal' },
                  { value: 'floor:asc', label: 'Lantai Terendah' },
                ],
              },
            ]}
          />
        </div>

        {loading ? (
          <LoadingState message="Memuat daftar kamar..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchRooms} />
        ) : rooms.length === 0 ? (
          <EmptyState
            icon={BedDouble}
            title="Tidak Ada Kamar Ditemukan"
            description="Tambahkan kamar baru atau ubah kata kunci pencarian dan filter."
            action={
              <Button
                onClick={() => {
                  setEditingRoom(null);
                  setFormOpen(true);
                }}
              >
                Tambah Kamar
              </Button>
            }
          />
        ) : viewMode === 'grid' ? (
          <div className="cards-grid">
            {rooms.map((room) => (
              <article key={room._id} className="room-card">
                {room.photoUrl && (
                  <img
                    src={room.photoUrl}
                    alt={`Kamar ${room.roomNumber}`}
                    className="room-card-image"
                  />
                )}
                <div className="room-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                      Kamar {room.roomNumber}
                    </h3>
                    <StatusBadge status={room.status} />
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                    {room.roomType} &bull; Lantai {room.floor} &bull; {room.areaSize}
                  </div>
                  <div className="font-bold text-primary" style={{ fontSize: '1.05rem' }}>
                    {formatCurrencyIDR(room.price)}
                    <span className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 400 }}>
                      {' '}
                      / bulan
                    </span>
                  </div>
                  <div className="room-facilities">
                    {(room.facilities || []).slice(0, 4).map((fac) => (
                      <span key={fac} className="facility-chip">
                        {fac}
                      </span>
                    ))}
                  </div>
                  <div className="action-row" style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                    <Button variant="ghost" size="sm" onClick={() => openDetail(room)}>
                      <Eye size={14} /> Detail
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingRoom(room);
                        setFormOpen(true);
                      }}
                    >
                      <Edit3 size={14} /> Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(room)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={rooms}
            renderMobileCard={(row) => (
              <>
                <div className="mobile-data-row">
                  <div>
                    <div className="font-bold">Kamar {row.roomNumber}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {row.roomType} &bull; Lantai {row.floor} &bull; {row.areaSize}
                    </div>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <div className="mobile-data-row">
                  <span className="mobile-data-label">Tarif Bulanan</span>
                  <span className="font-bold text-primary">{formatCurrencyIDR(row.price)}</span>
                </div>
                <div className="action-row" style={{ paddingTop: '0.35rem' }}>
                  <Button variant="ghost" size="sm" onClick={() => openDetail(row)}>
                    <Eye size={14} /> Detail
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditingRoom(row);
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

        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={setPage}
        />
      </div>

      <RoomFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={fetchRooms}
        initialData={editingRoom}
        properties={properties}
      />

      <RoomDetailModal
        isOpen={Boolean(detailRoom)}
        onClose={() => setDetailRoom(null)}
        room={detailRoom}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Kamar"
        message={`Yakin ingin menghapus Kamar ${deleteTarget?.roomNumber}? Tindakan ini tidak dapat dibatalkan.`}
        loading={deleting}
      />
    </div>
  );
};

export default RoomsPage;
