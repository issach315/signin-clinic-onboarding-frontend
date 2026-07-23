import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

export function AppNav() {
  const { user, logout, hasRole } = useAuth();
  const location = useLocation();

  const linkClass = (path) =>
    `text-sm font-semibold ${location.pathname === path ? "text-navy" : "text-ink-3 hover:text-ink"}`;

  return (
    <div className="flex items-center justify-between mb-5">
      <div className="head !mb-0">
        <div className="logo">SGN</div>
        <h1 className="h1">Clinic onboarding</h1>
      </div>
      <nav className="flex items-center gap-5">
        <Link to="/dashboard" className={linkClass("/dashboard")}>
          Dashboard
        </Link>
        {hasRole("super_admin", "admin") && (
          <Link to="/admin/users" className={linkClass("/admin/users")}>
            Users
          </Link>
        )}
        <span className="text-xs text-ink-3">{user?.full_name}</span>
        <button type="button" className="btn-ghost !h-9 !text-xs" onClick={logout}>
          Sign out
        </button>
      </nav>
    </div>
  );
}
