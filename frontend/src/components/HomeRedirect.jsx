import { Navigate } from "react-router-dom";
import { useAuth } from "../share/AuthContext";

export default function HomeRedirect() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to="/dashboard" replace />;
}
