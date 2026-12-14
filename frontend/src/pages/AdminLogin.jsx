import { Navigate } from "react-router-dom";

const AdminLogin = () => <Navigate to="/login?role=admin" replace />;

export default AdminLogin;
