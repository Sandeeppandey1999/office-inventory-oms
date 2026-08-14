import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types/user';

export default function RoleRoute({ allow }: { allow: Role[] }) {
  const { auth } = useAuth();
  if (!auth || !allow.includes(auth.role)) {
    return <Navigate to="/orders" replace />;
  }
  return <Outlet />;
}
