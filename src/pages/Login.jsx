import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { isAuthenticated, isLoading, login, isLoggingIn } = useAuth();
  const location = useLocation();
  const [error, setError] = useState(null);

  if (!isLoading && isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname || "/onboarding/new"} replace />;
  }

  const ERROR_MESSAGES = {
    not_provisioned: "This Google account hasn't been granted access yet. Ask an admin or super admin to add you first.",
    account_deactivated: "This account has been deactivated. Contact your administrator.",
  };

  const handleSignIn = async () => {
    setError(null);
    try {
      await login();
    } catch (err) {
      // Popup closed by the user isn't a real error — everything else is.
      if (err?.code !== "auth/popup-closed-by-user" && err?.code !== "auth/cancelled-popup-request") {
        setError(ERROR_MESSAGES[err?.errorCode] || err.message || "Sign-in didn't go through. Please try again.");
      }
    }
  };

  return (
    <div className="card mb-0 text-center">
      <div className="logo mx-auto mb-4">SGN</div>
      <h1 className="h1 mb-1.5">Clinic onboarding</h1>
      <p className="text-sm text-ink-2 mb-6 leading-relaxed">
        Sign in with your SIGNN Google account to onboard clinics, manage staff readiness, and
        track installations.
      </p>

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
