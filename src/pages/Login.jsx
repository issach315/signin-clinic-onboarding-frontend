import { LoginForm } from "../components/auth/LoginForm";

/** Default sign-in page — staff, clinic_admin, sales_intern, and
 * sales_representative all land here (via /login). Admin has its own
 * distinct page at /login/admin — see AdminLogin.jsx. */
export default function Login() {
  return (
    <LoginForm
      portal="common"
      badgeText="SGN"
      heading="Clinic onboarding"
      subtitle="Sign in with your SIGNN Google account to onboard clinics, manage staff readiness, and track installations."
    />
  );
}
