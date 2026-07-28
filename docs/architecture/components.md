# Components

The frontend uses a shared component architecture. Components are organized by their purpose, such as routing, pages, layouts, UI elements, maps, and common functionality.

## Application and Routing

### `App`

Main application entry point and route configuration.

**Responsibilities:**

- Defines application routes
- Configures authentication and protected routes
- Handles lazy-loaded routes
- Provides `FullPageLoader` as the `Suspense` fallback

### `AuthLayout`

Provides the layout for authentication pages.

**Contains:**

- `Login` (default sign-in, at `/login` — staff/clinic_admin/sales roles)
- `AdminLogin` (admin-only sign-in, at `/login/admin` and the `/login/superadmin` alias)

Both share sign-in logic/markup via `components/auth/LoginForm`, differing only in copy/branding.

### `ProtectedRoute`

Protects routes that require authentication and role-based access.

**Responsibilities:**

- Checks user authentication
- Validates required roles
- Prevents unauthorized access

**Example roles:**

- `admin`

### `OnboardingLayout`

Provides the common layout structure for the onboarding workflow.

---

## Application Pages

### `DashboardPage`

Displays the main application dashboard and related data.

**Uses:**

- `AppNav`
- `SearchInput`
- `Pagination`
- `ErrorBanner`
- `Skeleton`

### `UsersPage`

Provides user management and provisioning functionality.

**Features:**

- Provision users
- Display users
- Deactivate users
- Confirm destructive actions

**Access:**

- `admin`

### `Forbidden`

Displays an unauthorized-access message when the user does not have permission to access a route.

### `NotFound`

Displays a page-not-found message when the requested route does not exist.

---

## Onboarding Components

### `ClinicDetailsPage`

Collects and manages clinic information during onboarding.

**Features:**

- Clinic information
- Form validation
- Location selection
- Geofence configuration

**Uses:**

- `PageHeader`
- `StepIndicator`
- `LocationMap`
- React Hook Form
- Zod

### `StaffLoginsPage`

Handles staff login configuration during onboarding.

**Features:**

- Staff login setup
- Setup progress
- Go-live preparation

**Uses:**

- `PageHeader`
- `StepIndicator`
- `SetupProgress`
- `Spinner`

### `GoLivePage`

Handles the go-live stage of the onboarding process.

### `InstallationPage`

Handles installation checklist activities and installation photo uploads.

**Features:**

- Installation checklist
- Photo capture and upload
- Invoice display when available

**Uses:**

- `PageHeader`
- `StepIndicator`
- `Spinner`
- `InvoicedCard`

Photo uploads are implemented directly within this page using the native browser file input.

---

## Common Components

### `ErrorBanner`

Displays inline error messages with an optional retry action.

**Used by:**

- `DashboardPage`

### `EmptyState`

Displays a message when no data is available.

**Current Status:**

- Exported
- Currently unused

### `SetupProgress`

Displays an animated progress screen while an asynchronous operation is running.

**Used by:**

- `StaffLoginsPage`

---

## Layout Components

### `AppNav`

Provides the main application navigation bar.

**Contains:**

- Application logo
- Dashboard link
- Conditional Users link
- Current user information
- Sign-out action

The Users link is displayed based on the user's role.

### `PageHeader`

Provides a consistent header for onboarding pages.

**Contains:**

- Application logo
- Page title
- Page subtitle

### `StepIndicator`

Displays the user's progress through the onboarding workflow.

**Used by:**

- `ClinicDetailsPage`
- `StaffLoginsPage`
- `InstallationPage`

It is not used by `GoLivePage`.

---

## Form Components

The application does not currently use dedicated reusable form wrapper components.

Form functionality is implemented directly within the relevant pages using:

- React Hook Form
- Zod

### Clinic Form

Located in:

```text
pages/onboarding/ClinicDetailsPage.jsx
```

Used to manage and validate clinic information.

### User Provisioning Form

Located in:

```text
pages/UsersPage.jsx
```

Used to manage and validate user provisioning information.

---

## Modal and Dialog Components

### `Modal`

Provides a reusable animated modal container.

**Uses:**

- Framer Motion

**Used by:**

- `ConfirmDialog`
- `UsersPage`

### `ConfirmDialog`

Provides a reusable confirmation dialog with confirm and cancel actions.

**Used by:**

- `UsersPage`

**Current use case:**

- User deactivation confirmation

---

## List and Loading Components

### `Pagination`

Provides previous and next page navigation.

**Used by:**

- `DashboardPage`

### `SearchInput`

Provides a labeled search input with an associated icon.

**Used by:**

- `DashboardPage`

### `Skeleton`

Displays loading placeholders while data is being fetched.

**Used by:**

- `DashboardPage`
- `UsersPage`

### `Spinner`

Displays an inline loading indicator during asynchronous operations.

**Used by:**

- Multiple pages
- `StaffLoginsPage`
- `InstallationPage`

### `FullPageLoader`

Displays a full-page loading state.

**Used by:**

- `App.jsx`
- `ProtectedRoute`
- Multiple pages

Also used as the React `Suspense` fallback for lazy-loaded routes.

---

## Upload Components

The application does not currently have a dedicated reusable upload component.

Installation photo uploads are implemented directly in:

```text
pages/onboarding/InstallationPage.jsx
```

The implementation uses the native browser file input:

```jsx
<input type="file" capture="environment" />
```

Users can:

- Capture photos using the device camera
- Select existing photos
- Upload installation checklist images

The upload functionality is currently specific to `InstallationPage`.

---

## Authentication

### `Login` / `AdminLogin`

Provide the Google Sign-In interface — `Login` for staff/clinic_admin/sales roles at `/login`, `AdminLogin` for admin at `/login/admin` (and the `/login/superadmin` alias). Both wrap the shared `LoginForm` component, which owns the actual sign-in logic; only heading/copy/badge differ.

**Used by:**

- `AuthLayout`

### Authentication Flow

1. User opens the application.
2. Unauthenticated users are redirected to the Login page.
3. User signs in using Google.
4. Authentication is completed.
5. User accesses protected routes.
6. `ProtectedRoute` validates authentication and role permissions.

---

## Role-Based Components

The application does not have separate component trees for each user role.

Instead, role-based behavior is handled through:

- `ProtectedRoute`
- `hasRole()`
- Conditional rendering
- Role-based navigation

Role-based behavior determines:

- Which navigation items are visible
- Which actions are available
- Which pages can be accessed
- Which features are displayed

For example, the Users page is restricted to:

- `admin`

This approach allows the application to reuse common components while controlling access through authentication and authorization.

---

## Map Component

### `LocationMap`

Provides an interactive Leaflet map for clinic location selection and geofencing.

**Features:**

- Select location by clicking the map
- Drag the location marker
- Display a geofence circle
- Recenter the map using GPS

**Used by:**

- `ClinicDetailsPage`

---

## Button Components

### `Button`

Provides shared button styling and reusable button variants.

**Variants:**

- `PrimaryButton`
- `GhostButton`

Buttons are reused throughout the application.

---

## Component Directory Structure

```text
components/
├── common/
│   ├── ErrorBanner.jsx
│   ├── EmptyState.jsx
│   └── SetupProgress.jsx
│
├── layout/
│   ├── AppNav.jsx
│   ├── PageHeader.jsx
│   └── StepIndicator.jsx
│
├── map/
│   └── LocationMap.jsx
│
└── ui/
    ├── Button.jsx
    ├── ConfirmDialog.jsx
    ├── Modal.jsx
    ├── Pagination.jsx
    ├── SearchInput.jsx
    ├── Skeleton.jsx
    └── Spinner.jsx
```

---

## Component Architecture Summary

The frontend follows a **shared-component architecture**.

The application reuses common components instead of maintaining separate component trees for different user roles.

The main architectural principles are:

- **Reusable Components** — Common UI components are shared across multiple pages.
- **Shared Layouts** — Navigation and page headers provide a consistent experience.
- **Centralized Authentication** — `ProtectedRoute` handles authentication checks.
- **Role-Based Authorization** — Roles control access to pages and features.
- **Feature Components** — Components such as `LocationMap` provide feature-specific functionality.
- **Reusable UI** — Buttons, modals, dialogs, loaders, skeletons, and pagination are shared.
- **Feature-Level Uploads** — Installation photo uploads are currently handled by `InstallationPage`.
- **Form Validation** — React Hook Form and Zod manage form state and validation.
