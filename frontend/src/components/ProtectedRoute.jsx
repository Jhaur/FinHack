import { Navigate } from "react-router-dom";
import { useAuth } from "../share/AuthContext";

// Protects routes based on authentication and optional role/permission checks
export default function ProtectedRoute({ children, roles, permission }) {
  const { user, isAuthenticated, hasPermission, isRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.some((role) => isRole(role))) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl font-semibold text-gray-900">Access Denied</p>
        <p className="text-gray-500 mt-2">You don't have permission to view this page.</p>
      </div>
    );
  }

  if (permission && !hasPermission(permission)) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl font-semibold text-gray-900">Access Denied</p>
        <p className="text-gray-500 mt-2">You don't have permission to perform this action.</p>
      </div>
    );
  }

  return children;
}
