// components/Private/PrivateRoute.jsx
// Routes protégées : redirige vers /login si aucune session UI.
// (Le backend reste la source de vérité : ses routes exigent le cookie JWT.)
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const PrivateRoute = () => {
  const { userInfo } = useSelector((state) => state.auth);
  return userInfo ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
