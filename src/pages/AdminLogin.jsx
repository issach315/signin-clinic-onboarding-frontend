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
      heading="SIGNN Onboarding"
      subtitle="Sign in with your admin Google account to manage clinics, diagnostic centers, and hospitals, staff readiness, installations, and user access across the platform."
    />
  );
}
