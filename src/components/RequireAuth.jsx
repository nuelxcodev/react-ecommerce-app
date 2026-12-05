/* eslint-disable react/prop-types */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/Auth";

export function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  return user ? children : <Navigate to="/login" state={{ path: location.pathname }} replace />;
}

/** UI guard only – every /admin API route is also enforced on the server. */
export function RequireAdmin({ children }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ path: location.pathname }} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}
