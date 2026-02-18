import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, adminOnly }) => {
  const { user, isAdmin } = useAuth();

  if (adminOnly && !isAdmin) {
    return <Navigate to="/admin-login" replace />;
  }

  if (!adminOnly && !user) {
    return <Navigate to="/user-login" replace />;
  }

  return children;
};

export default ProtectedRoute;
