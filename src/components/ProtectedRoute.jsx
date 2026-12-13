import { Navigate, Outlet } from 'react-router-dom';
import { useAuthContext } from '../context/AuthProvider';

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, user, authLoading } = useAuthContext();

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center" role="status" aria-live="polite">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        <span className="sr-only">Checking your session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
