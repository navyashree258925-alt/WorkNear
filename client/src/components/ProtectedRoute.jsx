import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div style={styles.loading}>Checking your login...</div>;
  }

  if (!isAuthenticated) {
    if (
      allowedRoles?.length === 1 &&
      (allowedRoles[0] === "employer" ||
        allowedRoles[0] === "worker" ||
        allowedRoles[0] === "admin")
    ) {
      return (
        <Navigate
          to={`/login?role=${allowedRoles[0]}&redirect=${encodeURIComponent(location.pathname)}`}
          replace
        />
      );
    }

    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallbackRoute =
      user?.role === "admin"
        ? "/admin"
        : user?.role === "employer"
          ? "/employer"
          : "/worker";
    return <Navigate to={fallbackRoute} replace />;
  }

  return <Outlet />;
}

const styles = {
  loading: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#2b1b4b",
    fontSize: "18px",
    fontWeight: 700,
  },
};

export default ProtectedRoute;
