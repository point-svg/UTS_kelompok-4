import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, UserCog } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Modal,
  SearchBar,
  Select,
  StatusBadge,
} from '../../components/common';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'admin',
  isActive: 'true',
};

const AdminAccountsPage = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getUsers({ search });
      setUsers(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openAdd = () => {
    setEditingUser(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      password: '',
      role: user.role || 'admin',
      isActive: String(user.isActive),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      showToast('Nama dan email wajib diisi.', 'error');
      return;
    }
    if (!editingUser && form.password.length < 6) {
      showToast('Password minimal 6 karakter.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        isActive: form.isActive === 'true',
        ...(form.password ? { password: form.password } : {}),
      };
      if (editingUser) {
        await api.updateUser(editingUser._id, payload);
        showToast('Akun pengelola berhasil diperbarui.');
      } else {
        await api.createUser(payload);
        showToast('Akun admin baru berhasil dibuat.');
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await api.deleteUser(deleteTarget._id);
      showToast('Akun berhasil dihapus.');
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Nama',
      render: (row) => (
        <div>
          <div className="font-semibold">{row.name}</div>
          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
            {row.email}
          </div>
        </div>
      ),
    },
    { key: 'phone', label: 'Telepon', render: (row) => row.phone || '-' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <StatusBadge status={row.role.toUpperCase()} variant={row.role === 'owner' ? 'info' : 'neutral'} />
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => (
        <StatusBadge status={row.isActive ? 'Aktif' : 'Nonaktif'} variant={row.isActive ? 'success' : 'danger'} />
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="action-row">
          <Button variant="secondary" size="sm" onClick={() => openEdit(row)}>
            <Edit3 size={14} />
            Edit
          </Button>
          {row.role !== 'owner' && (
            <Button variant="danger" size="sm" onClick={() => setDeleteTarget(row)}>
              <Trash2 size={14} />
              Hapus
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Manajemen Akun Admin</h2>
          <p className="page-subtitle">Kelola akun pengelola operasional (Admin Kos).</p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={18} />
          Tambah Admin
        </Button>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari nama atau email admin..." />
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchUsers} />
        ) : users.length === 0 ? (
          <EmptyState icon={UserCog} title="Belum Ada Akun Admin" />
        ) : (
          <DataTable columns={columns} data={users} />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Edit Akun Pengelola' : 'Tambah Akun Admin Baru'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="admin-user-form" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Akun'}
            </Button>
          </>
        }
      >
        <form id="admin-user-form" onSubmit={handleSubmit}>
          <Input
            label="Nama Lengkap"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Email Login"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label="Nomor Telepon"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <div className="form-grid-2">
            <Select
              label="Role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              options={[
                { value: 'admin', label: 'Admin Kos' },
                { value: 'owner', label: 'Owner' },
              ]}
            />
            <Select
              label="Status Akun"
              value={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.value })}
              options={[
                { value: 'true', label: 'Aktif' },
                { value: 'false', label: 'Nonaktif' },
              ]}
            />
          </div>
          <Input
            label={editingUser ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password'}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Minimal 6 karakter"
            required={!editingUser}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Akun Admin"
        message={`Hapus akun "${deleteTarget?.name}" (${deleteTarget?.email})?`}
        loading={submitting}
      />
    </div>
  );
};

export default AdminAccountsPage;
