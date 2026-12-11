import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  BedDouble,
  Users,
  CreditCard,
  Wallet,
  MessageSquareWarning,
  Megaphone,
  UserCog,
  UserCircle,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';
import { getUiPreferences, saveUiPreference } from '../../utils/storage';

const MENU_BY_ROLE = {
  owner: [
    { label: 'Dashboard', path: '/owner/dashboard', icon: LayoutDashboard, section: 'Utama' },
    { label: 'Properti Kos', path: '/owner/properties', icon: Building2, section: 'Manajemen' },
    { label: 'Manajemen Kamar', path: '/owner/rooms', icon: BedDouble, section: 'Manajemen' },
    { label: 'Penghuni', path: '/owner/tenants', icon: Users, section: 'Manajemen' },
    { label: 'Pembayaran', path: '/owner/payments', icon: CreditCard, section: 'Keuangan' },
    { label: 'Keuangan & Laporan', path: '/owner/finances', icon: Wallet, section: 'Keuangan' },
    { label: 'Pengaduan', path: '/owner/complaints', icon: MessageSquareWarning, section: 'Operasional' },
    { label: 'Pengumuman', path: '/owner/announcements', icon: Megaphone, section: 'Operasional' },
    { label: 'Akun Admin', path: '/owner/admins', icon: UserCog, section: 'Pengaturan' },
    { label: 'Profil Saya', path: '/owner/profile', icon: UserCircle, section: 'Pengaturan' },
  ],
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, section: 'Utama' },
    { label: 'Manajemen Kamar', path: '/admin/rooms', icon: BedDouble, section: 'Operasional' },
    { label: 'Penghuni', path: '/admin/tenants', icon: Users, section: 'Operasional' },
    { label: 'Pembayaran', path: '/admin/payments', icon: CreditCard, section: 'Operasional' },
    { label: 'Pengeluaran', path: '/admin/finances', icon: Wallet, section: 'Operasional' },
    { label: 'Pengaduan', path: '/admin/complaints', icon: MessageSquareWarning, section: 'Layanan' },
    { label: 'Pengumuman', path: '/admin/announcements', icon: Megaphone, section: 'Layanan' },
    { label: 'Profil Saya', path: '/admin/profile', icon: UserCircle, section: 'Akun' },
  ],
  tenant: [
    { label: 'Beranda', path: '/tenant/dashboard', icon: Home, section: 'Utama' },
    { label: 'Kamar Saya', path: '/tenant/room', icon: BedDouble, section: 'Hunian' },
    { label: 'Tagihan & Bayar', path: '/tenant/payments', icon: CreditCard, section: 'Hunian' },
    { label: 'Pengaduan', path: '/tenant/complaints', icon: MessageSquareWarning, section: 'Layanan' },
    { label: 'Pengumuman', path: '/tenant/announcements', icon: Megaphone, section: 'Layanan' },
    { label: 'Profil', path: '/tenant/profile', icon: UserCircle, section: 'Akun' },
  ],
};

const BOTTOM_TABS_BY_ROLE = {
  owner: ['/owner/dashboard', '/owner/rooms', '/owner/tenants', '/owner/payments', '/owner/finances'],
  admin: ['/admin/dashboard', '/admin/rooms', '/admin/tenants', '/admin/payments', '/admin/complaints'],
  tenant: ['/tenant/dashboard', '/tenant/room', '/tenant/payments', '/tenant/complaints', '/tenant/profile'],
};

const ROLE_LABELS = {
  owner: 'Owner',
  admin: 'Admin Kos',
  tenant: 'Penghuni',
};

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => getUiPreferences().sidebarCollapsed);

  const role = user?.role || 'tenant';
  const menuItems = MENU_BY_ROLE[role] || [];
  const bottomPaths = BOTTOM_TABS_BY_ROLE[role] || [];
  const bottomItems = menuItems.filter((item) => bottomPaths.includes(item.path));

  const currentItem =
    menuItems.find((item) => location.pathname.startsWith(item.path)) || menuItems[0];

  const handleToggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    saveUiPreference('sidebarCollapsed', next);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const groupedMenu = menuItems.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {});

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-is-collapsed' : ''}`}>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Building2 size={20} />
            </div>
            <div className="brand-text">
              <span className="brand-name">KosControl</span>
              <span className="brand-tagline">Smart Boarding House</span>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Navigasi utama">
          {Object.entries(groupedMenu).map(([sectionName, items]) => (
            <React.Fragment key={sectionName}>
              <div className="nav-section-label">{sectionName}</div>
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    title={item.label}
                  >
                    <Icon size={18} style={{ flexShrink: 0 }} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-mini-card">
            <div className="avatar-circle">{getInitials(user?.name)}</div>
            <div className="user-mini-info" style={{ minWidth: 0 }}>
              <div className="truncate font-semibold" style={{ fontSize: '0.84rem' }}>
                {user?.name}
              </div>
              <div className="truncate text-muted" style={{ fontSize: '0.73rem' }}>
                {user?.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-full"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span className="sidebar-logout-label">Keluar</span>
          </button>
        </div>
      </aside>

      <div className="app-main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
            >
              <Menu size={20} />
            </button>

            <button
              type="button"
              className="desktop-collapse-btn"
              onClick={handleToggleCollapse}
              aria-label="Ubah lebar sidebar"
            >
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>

            <div className="breadcrumb">
              <div className="breadcrumb-trail">
                <span>KosControl</span>
                <ChevronRight size={13} />
                <span>{ROLE_LABELS[role]}</span>
                <ChevronRight size={13} />
                <span>{currentItem?.label}</span>
              </div>
              <h1 className="page-heading">{currentItem?.label || 'Dashboard'}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <span className="role-pill">{ROLE_LABELS[role]}</span>
          </div>
        </header>

        <main className="main-content">{children}</main>

        <footer className="app-footer">
          KosControl &copy; {new Date().getFullYear()} — Smart Boarding House Management System
        </footer>
      </div>

      <nav className="bottom-nav" aria-label="Navigasi cepat mobile">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span className="truncate" style={{ maxWidth: '64px' }}>
                {item.label.split(' ')[0]}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default AppLayout;
