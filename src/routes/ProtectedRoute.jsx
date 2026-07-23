import { Navigate, Outlet, useLocation } from "react-router-dom";

import { FullPageLoader } from "../components/ui/Spinner";
import { useAuth } from "../hooks/useAuth";

/** Gates a route subtree behind an authenticated session, optionally
 * restricted to specific roles. Unauthenticated users are bounced to
 * /login (remembering where they were headed); authenticated users
 * missing the required role land on /forbidden. */
export function ProtectedRoute({ roles }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader label="Checking your session…" />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
