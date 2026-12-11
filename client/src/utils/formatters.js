export const formatCurrencyIDR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDateID = (dateValue) => {
  if (!dateValue) return '-';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const formatMonthYearID = (monthKey) => {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || '-';
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(date);
};

export const getCurrentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

export const getStatusVariant = (status) => {
  const map = {
    // Room
    Kosong: 'success',
    Terisi: 'info',
    Dipesan: 'warning',
    Maintenance: 'danger',
    // Tenant
    Aktif: 'success',
    Menunggu: 'warning',
    Keluar: 'neutral',
    // Payment
    Lunas: 'success',
    'Menunggu verifikasi': 'warning',
    'Belum dibayar': 'neutral',
    Terlambat: 'danger',
    Ditolak: 'danger',
    // Complaint
    Baru: 'info',
    Diproses: 'warning',
    Selesai: 'success',
  };
  return map[status] || 'neutral';
};
