// components/Private/AdminRoute.jsx
// Accès back-office : admin et superadmin uniquement (DEC-016).
// Le backend reste la source de vérité (authorize sur /api/admin).
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const ADMIN_ROLES = ["moderateur", "admin", "superadmin"]; // le modérateur ne voit que sa file (liens filtrés + API vérrouillée)

const AdminRoute = () => {
  const { userInfo } = useSelector((state) => state.auth);
  return userInfo && ADMIN_ROLES.includes(userInfo.role) ? (
    <Outlet />
  ) : (
    <Navigate to="/" replace />
  );
};

export default AdminRoute;
