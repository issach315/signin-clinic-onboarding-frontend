import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

const ERROR_MESSAGES = {
  not_provisioned: "This Google account hasn't been granted access yet. Ask an admin to add you first.",
  account_deactivated: "This account has been deactivated. Contact your administrator.",
  not_admin: "This sign-in page is for admin accounts only. Use the regular login page instead.",
  admin_must_use_admin_login: "Admin accounts must sign in from the admin login page.",
};

/** Shared sign-in logic/markup behind the two distinct login pages
 * (pages/Login.jsx for staff/sales/clinic_admin, pages/AdminLogin.jsx for
 * admin) — same Google/Firebase flow either way, only the copy differs.
 * `portal` ("common" or "admin") is sent to the backend, which rejects a
 * login where the account's actual role doesn't match the page used. */
export function LoginForm({ badgeText, heading, subtitle, portal = "common", eyebrow }) {
  const { isAuthenticated, isLoading, login, isLoggingIn, user } = useAuth();
  const location = useLocation();
  const [error, setError] = useState(null);

  if (!isLoading && isAuthenticated) {
    const defaultDestination = user?.role === "admin" ? "/dashboard/admin" : "/onboarding/new";
    return <Navigate to={location.state?.from?.pathname || defaultDestination} replace />;
  }

  const handleSignIn = async () => {
    setError(null);
    try {
      await login(portal);
    } catch (err) {
      // Popup closed by the user isn't a real error — everything else is.
      if (err?.code !== "auth/popup-closed-by-user" && err?.code !== "auth/cancelled-popup-request") {
        setError(ERROR_MESSAGES[err?.errorCode] || err.message || "Sign-in didn't go through. Please try again.");
      }
    }
  };

  return (
    <div className="card mb-0 text-center">
      <div className="logo mx-auto mb-4">{badgeText}</div>
      {eyebrow && (
        <div className="text-xs font-bold uppercase tracking-wide text-blue mb-1.5">{eyebrow}</div>
      )}
      <h1 className="h1 mb-1.5">{heading}</h1>
      <p className="text-sm text-ink-2 mb-6 leading-relaxed">{subtitle}</p>

      {error && (
        <div className="err show mb-4 text-left rounded-[9px] bg-red/10 px-3.5 py-3">{error}</div>
      )}

      <button
        type="button"
        onClick={handleSignIn}
        disabled={isLoggingIn}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        <i className={`ti ti-${isLoggingIn ? "loader-2 animate-spin" : "brand-google"}`} />
        {isLoggingIn ? "Signing in…" : "Sign in with Google"}
      </button>

      <p className="foot">
        SIGNN Intelligent Systems Pvt Ltd · Miyapur, Hyderabad
        <br />
        Data stored per DPDP Act 2023.
      </p>
    </div>
  );
}
