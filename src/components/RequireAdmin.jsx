
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RequireAdmin({ children }) {
  const {
    user,
    isAdmin,
    loading,
    adminLoading,
  } = useAuth();

  if (loading || adminLoading) {
    return (
      <div className="route-loading">
        Checking administrator access...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default RequireAdmin;
