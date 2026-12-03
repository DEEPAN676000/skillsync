import React, { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import { UserRole } from '../../types/index.js';
import { useToast } from '../../context/ToastContext.js';

interface ProtectedRouteProps {
  children: React.ReactElement;
  roles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { user, activeRole, loading } = useAuth();
  const location = useLocation();
  const { showToast } = useToast();
  const notifiedRef = useRef<string | null>(null);

  const wrongRole = Boolean(user && roles && !roles.includes(activeRole));

  useEffect(() => {
    if (wrongRole && notifiedRef.current !== location.pathname) {
      notifiedRef.current = location.pathname;
      showToast(
        activeRole === 'teacher' ? 'Opened your Teacher dashboard' : 'Opened your Learner dashboard',
        'info'
      );
    }
  }, [wrongRole, activeRole, location.pathname, showToast]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FFFFFF]">
        <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] rounded-none animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (wrongRole) {
    return (
      <Navigate
        to={activeRole === 'teacher' ? '/dashboard/teacher' : '/dashboard/learner'}
        replace
      />
    );
  }

  return children;
};
