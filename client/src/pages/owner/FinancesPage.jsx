import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  FilterBar,
  Input,
  LoadingState,
  Modal,
  SearchBar,
  Select,
  StatCard,
  StatusBadge,
  Textarea,
} from '../../components/common';
import IncomeExpenseChart from '../../components/dashboard/IncomeExpenseChart';
import { formatCurrencyIDR, formatDateID } from '../../utils/formatters';

const CATEGORIES = ['Listrik', 'Air', 'Internet', 'Perawatan', 'Kebersihan', 'Gaji', 'Lainnya'];

const initialForm = {
  property: '',
  title: '',
  category: 'Listrik',
  amount: '',
  date: new Date().toISOString().slice(0, 10),
  description: '',
};

const FinancesPage = () => {
  const { showToast } = useToast();
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, netBalance: 0 });
  const [chartSeries, setChartSeries] = useState([]);
  const [properties, setProperties] = useState([]);

  const [month, setMonth] = useState('');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [expRes, propRes, dashRes] = await Promise.all([
        api.getExpenses({ month, category, search }),
        api.getProperties(),
        api.getAdminDashboard(),
      ]);
      setExpenses(expRes.data || []);
      setSummary(expRes.meta || { totalIncome: 0, totalExpense: 0, netBalance: 0 });
      setProperties(propRes.data || []);
      setChartSeries(dashRes.data?.chartSeries || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [month, category, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAdd = () => {
    setEditingItem(null);
    setForm({
      ...initialForm,
      property: properties[0]?._id || '',
      date: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      property: item.property?._id || item.property || properties[0]?._id || '',
      title: item.title || '',
      category: item.category || 'Listrik',
      amount: String(item.amount ?? ''),
      date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '',
      description: item.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.property || !form.title.trim() || !form.amount || Number(form.amount) <= 0) {
      showToast('Lengkapi properti, judul, dan nominal pengeluaran yang valid.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editingItem) {
        await api.updateExpense(editingItem._id, payload);
        showToast('Catatan pengeluaran diperbarui.');
      } else {
        await api.createExpense(payload);
        showToast('Pengeluaran baru berhasil dicatat.');
      }
      setModalOpen(false);
      fetchData();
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
      await api.deleteExpense(deleteTarget._id);
      showToast('Catatan pengeluaran dihapus.');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Pengeluaran',
      render: (row) => (
        <div>
          <div className="font-semibold">{row.title}</div>
          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
            {row.property?.name || '-'} &bull; {row.description || 'Tanpa keterangan'}
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Kategori',
      render: (row) => <StatusBadge status={row.category} variant="neutral" />,
    },
    {
      key: 'date',
      label: 'Tanggal',
      render: (row) => formatDateID(row.date),
    },
    {
      key: 'amount',
      label: 'Nominal',
      render: (row) => (
        <span className="font-bold text-danger">{formatCurrencyIDR(row.amount)}</span>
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
          <h2 className="page-title">Keuangan &amp; Pengeluaran Kos</h2>
          <p className="page-subtitle">
            Pantau pemasukan sewa lunas, catat pengeluaran operasional, dan filter per periode.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={18} />
          Catat Pengeluaran
        </Button>
      </div>

      <section className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <StatCard
          label="Total Pemasukan (Lunas)"
          value={formatCurrencyIDR(summary.totalIncome)}
          subtext={month ? `Periode ${month}` : 'Semua periode'}
          icon={TrendingUp}
          tone="primary"
        />
        <StatCard
          label="Total Pengeluaran"
          value={formatCurrencyIDR(summary.totalExpense)}
          subtext={`${expenses.length} transaksi pengeluaran`}
          icon={TrendingDown}
          tone="danger"
        />
        <StatCard
          label="Saldo Bersih"
          value={formatCurrencyIDR(summary.netBalance)}
          subtext="Selisih pemasukan & pengeluaran"
          icon={Wallet}
          tone={summary.netBalance >= 0 ? 'info' : 'warning'}
        />
      </section>

      <div style={{ marginBottom: '1.25rem' }}>
        <IncomeExpenseChart data={chartSeries} />
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari judul pengeluaran..." />
          <FilterBar
            filters={[
              {
                key: 'category',
                label: 'Filter Kategori',
                value: category,
                onChange: setCategory,
                options: [
                  { value: 'all', label: 'Semua Kategori' },
                  ...CATEGORIES.map((c) => ({ value: c, label: c })),
                ],
              },
            ]}
          >
            <input
              type="month"
              className="form-control"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              aria-label="Filter bulan"
              style={{ width: 'auto' }}
            />
            {month && (
              <Button variant="ghost" size="sm" onClick={() => setMonth('')}>
                Reset Bulan
              </Button>
            )}
          </FilterBar>
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchData} />
        ) : expenses.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="Belum Ada Catatan Pengeluaran"
            description="Catat biaya listrik, air, internet, atau perawatan kos."
            action={<Button onClick={openAdd}>Catat Pengeluaran</Button>}
          />
        ) : (
          <DataTable columns={columns} data={expenses} />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Pengeluaran' : 'Catat Pengeluaran Baru'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="expense-form" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </>
        }
      >
        <form id="expense-form" onSubmit={handleSubmit}>
          <Select
            label="Properti Kos"
            value={form.property}
            onChange={(e) => setForm({ ...form, property: e.target.value })}
            options={properties.map((p) => ({ value: p._id, label: p.name }))}
            required
          />
          <Input
            label="Judul Pengeluaran"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Contoh: Tagihan Listrik PLN"
            required
          />
          <div className="form-grid-2">
            <Select
              label="Kategori"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              required
            />
            <Input
              label="Nominal (IDR)"
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <Input
            label="Tanggal Pengeluaran"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
          <Textarea
            label="Keterangan"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Catatan Pengeluaran"
        message={`Hapus catatan pengeluaran "${deleteTarget?.title}"?`}
        loading={submitting}
      />
    </div>
  );
};

export default FinancesPage;
