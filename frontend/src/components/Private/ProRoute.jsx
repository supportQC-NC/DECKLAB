// components/Private/ProRoute.jsx
// Espace professionnel : comptes pro (et admins pour support).
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const PRO_ROLES = ["pro", "admin", "superadmin"];

const ProRoute = () => {
  const { userInfo } = useSelector((state) => state.auth);
  return userInfo && PRO_ROLES.includes(userInfo.role) ? (
    <Outlet />
  ) : (
    <Navigate to="/" replace />
  );
};

export default ProRoute;
