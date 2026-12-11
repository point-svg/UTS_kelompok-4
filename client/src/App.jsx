import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/auth/LoginPage';
import OwnerDashboardPage from './pages/owner/OwnerDashboardPage';
import PropertiesPage from './pages/owner/PropertiesPage';
import AdminAccountsPage from './pages/owner/AdminAccountsPage';
import FinancesPage from './pages/owner/FinancesPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import RoomsPage from './pages/admin/RoomsPage';
import TenantsPage from './pages/admin/TenantsPage';
import PaymentsPage from './pages/admin/PaymentsPage';
import ComplaintsPage from './pages/admin/ComplaintsPage';
import AnnouncementsPage from './pages/admin/AnnouncementsPage';

import TenantDashboardPage from './pages/tenant/TenantDashboardPage';
import TenantRoomPage from './pages/tenant/TenantRoomPage';
import TenantPaymentsPage from './pages/tenant/TenantPaymentsPage';
import TenantComplaintsPage from './pages/tenant/TenantComplaintsPage';
import TenantAnnouncementsPage from './pages/tenant/TenantAnnouncementsPage';
import ProfilePage from './pages/tenant/ProfilePage';

const RoleRedirect = () => {
  const { isAuthenticated, user, getHomeRoute, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={getHomeRoute(user?.role)} replace />;
};

const ProtectedShell = ({ allowedRoles, children }) => (
  <ProtectedRoute allowedRoles={allowedRoles}>
    <AppLayout>{children}</AppLayout>
  </ProtectedRoute>
);

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<RoleRedirect />} />

            {/* OWNER ROUTES */}
            <Route
              path="/owner/dashboard"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <OwnerDashboardPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/properties"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <PropertiesPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/rooms"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <RoomsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/tenants"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <TenantsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/payments"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <PaymentsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/finances"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <FinancesPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/complaints"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <ComplaintsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/announcements"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <AnnouncementsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/admins"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <AdminAccountsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/owner/profile"
              element={
                <ProtectedShell allowedRoles={['owner']}>
                  <ProfilePage />
                </ProtectedShell>
              }
            />

            {/* ADMIN ROUTES */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedShell allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/rooms"
              element={
                <ProtectedShell allowedRoles={['admin']}>
                  <RoomsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/tenants"
              element={
                <ProtectedShell allowedRoles={['admin']}>
                  <TenantsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/payments"
              element={
                <ProtectedShell allowedRoles={['admin']}>
                  <PaymentsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/finances"
              element={
                <ProtectedShell allowedRoles={['admin']}>
                  <FinancesPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/complaints"
              element={
                <ProtectedShell allowedRoles={['admin']}>
                  <ComplaintsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/announcements"
              element={
                <ProtectedShell allowedRoles={['admin']}>
                  <AnnouncementsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/admin/profile"
              element={
                <ProtectedShell allowedRoles={['admin']}>
                  <ProfilePage />
                </ProtectedShell>
              }
            />

            {/* TENANT ROUTES */}
            <Route
              path="/tenant/dashboard"
              element={
                <ProtectedShell allowedRoles={['tenant']}>
                  <TenantDashboardPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/tenant/room"
              element={
                <ProtectedShell allowedRoles={['tenant']}>
                  <TenantRoomPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/tenant/payments"
              element={
                <ProtectedShell allowedRoles={['tenant']}>
                  <TenantPaymentsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/tenant/complaints"
              element={
                <ProtectedShell allowedRoles={['tenant']}>
                  <TenantComplaintsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/tenant/announcements"
              element={
                <ProtectedShell allowedRoles={['tenant']}>
                  <TenantAnnouncementsPage />
                </ProtectedShell>
              }
            />
            <Route
              path="/tenant/profile"
              element={
                <ProtectedShell allowedRoles={['tenant']}>
                  <ProfilePage />
                </ProtectedShell>
              }
            />

            <Route path="*" element={<RoleRedirect />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
