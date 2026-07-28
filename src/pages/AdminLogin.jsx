import { LoginForm } from "../components/auth/LoginForm";

/** Admin-only sign-in page, at /login/admin (and the /login/superadmin
 * vanity alias) — same underlying Google/Firebase flow as the default
 * Login page, distinct copy/branding only. */
export default function AdminLogin() {
  return (
    <LoginForm
      portal="admin"
      badgeText="SGN"
      eyebrow="Admin sign-in"
      heading="Clinic onboarding"
      subtitle="Sign in with your admin Google account to manage clinics, staff readiness, installations, and user access across the platform."
    />
  );
}
