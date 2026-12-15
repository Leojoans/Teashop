// D:\tea\frontend\src\components\ProtectedRoute.jsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ADMIN_LOGIN_PATH } from "../config";

export function CustomerRoute({ children }) {
  const { customer } = useAuth();
  const location = useLocation();
  if (!customer) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

export function AdminRoute({ children }) {
  const { admin } = useAuth();
  if (!admin) return <Navigate to={ADMIN_LOGIN_PATH} replace />;
  return children;
}