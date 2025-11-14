import { Navigate, useLocation } from 'react-router-dom';
import { PropsWithChildren } from 'react';
import { useAuthStore } from '../store/auth-store';
import { Role } from '../types/domain';

interface ProtectedRouteProps {
  allowRoles?: Role[];
}

export const ProtectedRoute = ({ allowRoles, children }: PropsWithChildren<ProtectedRouteProps>) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowRoles && !allowRoles.includes(user.role)) {
    return <Navigate to="/home" replace />;
  }

  return <>{children}</>;
};


