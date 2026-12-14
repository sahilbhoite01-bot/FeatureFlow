import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Skeleton } from "./Interface";

export default function ProtectedRoute({ children, adminOnly, companyOnly, superAdminOnly, workspaceAdminOnly }) {
  const { user, isAdmin, isSuperAdmin, isCompanyAdmin, isWorkspaceAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="ff-page"><Skeleton label="Checking your account" /></div>;
  if (superAdminOnly && !isSuperAdmin) return <Navigate to="/super-admin/login" replace />;
  if (companyOnly && !isCompanyAdmin) return <Navigate to={user ? "/workspaces" : "/company/login"} replace />;
  if (workspaceAdminOnly && !isWorkspaceAdmin) return <Navigate to={user ? "/workspaces" : "/company/login"} replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/admin-login" replace />;
  if (!adminOnly && !companyOnly && !superAdminOnly && !user) {
    return <Navigate to="/user-login" replace state={{ returnTo: location.pathname + location.search + location.hash }} />;
  }
  return children;
}
