import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { AuthLayout } from "./layouts/AuthLayout";
import { OnboardingLayout } from "./layouts/OnboardingLayout";
import { FullPageLoader } from "./components/ui/Spinner";
import { ProtectedRoute } from "./routes/ProtectedRoute";

// Route-level code splitting: the firebase SDK (only needed by Login) and
// framer-motion/each page's own query code no longer sit in the initial
// bundle — Vite emits a separate chunk per lazy import.
const Login = lazy(() => import("./pages/Login"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const UsersPage = lazy(() => import("./pages/UsersPage"));
const Forbidden = lazy(() => import("./pages/Forbidden"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ClinicDetailsPage = lazy(() => import("./pages/onboarding/ClinicDetailsPage"));
const StaffLoginsPage = lazy(() => import("./pages/onboarding/StaffLoginsPage"));
const GoLivePage = lazy(() => import("./pages/onboarding/GoLivePage"));
const InstallationPage = lazy(() => import("./pages/onboarding/InstallationPage"));
const AdminClinicStaffPage = lazy(() => import("./pages/admin/AdminClinicStaffPage"));

export default function App() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<OnboardingLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/onboarding/new" element={<ClinicDetailsPage />} />
            <Route path="/onboarding/:clinicId/staff" element={<StaffLoginsPage />} />
            <Route path="/onboarding/:clinicId/go-live" element={<GoLivePage />} />
            <Route path="/onboarding/:clinicId/installation" element={<InstallationPage />} />
            <Route path="/forbidden" element={<Forbidden />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={["super_admin", "admin"]} />}>
          <Route element={<OnboardingLayout />}>
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/clinics/:clinicId/staff" element={<AdminClinicStaffPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
