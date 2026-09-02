import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ProtectedRoute = ({ allowedRoles }) => {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="p-8 text-center bg-white rounded-lg border border-slate-200 shadow-xs max-w-md mx-auto mt-12">
        <h2 className="text-xl font-bold text-rose-600 mb-2">403 Access Forbidden</h2>
        <p className="text-xs text-slate-600 mb-4">
          Your account role (<span className="font-semibold">{user.role}</span>) does not have authorization to view this page.
        </p>
        <a href="/" className="px-4 py-2 bg-sky-600 text-white font-semibold text-xs rounded-md">
          Return to Dashboard
        </a>
      </div>
    );
  }

  return <Outlet />;
};
