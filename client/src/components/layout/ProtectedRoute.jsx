import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingState from '../common/LoadingState';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { isAuthenticated, user, loading, getHomeRoute } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: '3rem 1rem', maxWidth: 480, margin: '0 auto' }}>
        <LoadingState message="Memeriksa sesi pengguna..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeRoute(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
