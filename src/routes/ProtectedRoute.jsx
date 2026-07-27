import { Navigate, Outlet, useLocation } from "react-router-dom";

import { FullPageLoader } from "../components/ui/Spinner";
import { useAuth } from "../hooks/useAuth";

const SALES_ROLES = ["sales_intern", "sales_representative"];
const SALES_HOME = "/onboarding/new";

/** Gates a route subtree behind an authenticated session, optionally
 * restricted to specific roles. Unauthenticated users are bounced to
 * /login (remembering where they were headed); authenticated users
 * missing the required role land on /forbidden. Sales roles only ever
 * see the clinic onboarding wizard (details → staff → go-live →
 * installation/invoice) — anything outside /onboarding bounces back to
 * a fresh onboarding form. */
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

  if (SALES_ROLES.includes(user.role) && !location.pathname.startsWith("/onboarding")) {
    return <Navigate to={SALES_HOME} replace />;
  }

  return <Outlet />;
}
