# Frontend Documentation — SIGNN Clinic Onboarding

> **Note:** The repository names the project's UI folder `frontend/`, not `ui/`.
> Frontend documentation is located at `frontend/docs/`.

---

## Purpose

The SIGNN frontend is a single-page application used by SIGNN staff to onboard clinics onto the platform.

The application supports the complete clinic onboarding process, including:

1. Capturing clinic details
2. Building a staff readiness roster
3. Taking the clinic live
4. Running the on-site installation checklist
5. Managing installation proof photos
6. Generating the installation invoice

The installation process includes items such as:

* QR posters
* Standee
* Monitor
* Proof photos

The application also includes a small internal user-management screen for administrators.

---

## Technology Stack

The frontend is built using the following technologies.

### UI Framework

**React 19**

The application uses React with JSX.

There is no TypeScript in the project.

---

### Build Tool

**Vite 6**

Vite is used as the frontend development server and build tool.

---

### Routing

**React Router 7**

React Router handles client-side navigation and route protection.

---

### Server State and Data Fetching

**Redux Toolkit Query (RTK Query)**

RTK Query is used for all application state and server data fetching.

The project uses:

* One RTK Query `baseApi` slice
* Domain-specific endpoint files under `src/store/apis/`

There are no manually written Redux slices.

---

### Forms and Validation

The application uses:

* React Hook Form
* Zod
* `@hookform/resolvers`

React Hook Form manages form state, while Zod handles schema validation.

---

### Styling

**Tailwind CSS 3**

Tailwind CSS is used for styling the application.

---

### Authentication

**Firebase Auth**

The Firebase client SDK is used for Google sign-in.

The Firebase ID token is exchanged with the backend for a server-side session cookie.

---

### Maps

The application uses:

* Leaflet
* React-Leaflet
* OpenStreetMap tiles

Google Maps is not used.

The project contains an unused Google Maps API key placeholder, but location selection currently uses free Leaflet/OpenStreetMap tiles.

---

### Animation

**Framer Motion**

Framer Motion is used for UI animations and transitions.

---

### HTTP

**Axios**

Axios is used for HTTP communication with the backend.

Axios is wrapped by a custom RTK Query:

```text
axiosBaseQuery
```

---

## Main User Roles

User roles come from the backend `User.role` field and are carried in the user's session.

The frontend does not compute or store its own separate copy of the user's role.

### `super_admin`

The `super_admin` role has full access to:

* All clinics
* User management
* The complete onboarding flow

---

### `admin`

The `admin` role has the same UI access as `super_admin`.

The main restriction is:

* Cannot deactivate users

This restriction is enforced server-side by the backend.

---

### `clinic_admin`

The `clinic_admin` role is scoped to their own clinic.

They can edit:

* Staff roster
* Installation checklist
* Invoice

These permissions apply to their own clinic.

---

### `staff`

The `staff` role is scoped to their own clinic.

The role is read-only.

The read-only restriction is enforced server-side.

---

For detailed role-specific UI access, see the role documentation in the [Documentation Index](#documentation-index).

---

## Main Application Flows

### Authentication

The authentication flow is:

```text
Google Sign-in
      ↓
Firebase Auth
      ↓
Firebase ID Token
      ↓
Backend Authentication API
      ↓
httpOnly Session Cookie
```

---

### Onboarding Wizard

The clinic onboarding flow follows these stages:

```text
Clinic Details
      ↓
Staff Logins
      ↓
Go Live
      ↓
Installation & Invoice
```

---

### User Management

Internal user management allows authorized users to:

* Provision users
* Edit users
* Deactivate users

User management is available to:

* `super_admin`
* `admin`

However, user deactivation is enforced by the backend and is allowed only for `super_admin`.

---

## Architecture Overview

```mermaid
flowchart LR
    Browser["React SPA (Vite build)"] -->|axios, credentials: include| API["Backend API (/api/v1)"]
    Browser -->|Google sign-in popup| Firebase["Firebase Auth"]
    Firebase -->|ID token| Browser
    Browser -->|POST /auth/firebase/login| API
    API -->|httpOnly session cookie| Browser
```

### Server Data Management

All server data flows through **RTK Query**.

The application uses:

* One `baseApi` slice
* Domain-specific endpoint files under:

```text
src/store/apis/
```

There are no manually written Redux slices.

---

### Authentication and Sessions

The frontend does not handle authentication tokens directly.

The session is stored in an:

```text
httpOnly cookie
```

The cookie is set by the backend.

The `useAuth()` hook determines the authentication state based on whether:

```text
GET /auth/me
```

succeeds.

In simple terms:

```text
GET /auth/me succeeds
        ↓
User is authenticated

GET /auth/me fails
        ↓
User is not authenticated
```

---

### Route Loading

Application routes are lazy-loaded using:

```text
React.lazy
```

Each page is loaded separately.

This helps reduce the size of the initial frontend bundle.

---

# Documentation Index

The frontend documentation is organized into architecture and flow documentation.

## Installed Packages

**File:**

```text
architecture/installed-packages.md
```

**Purpose:**

Documents the frontend dependencies and explains where each package is used.

---

## Components

**File:**

```text
architecture/components.md
```

**Purpose:**

Documents reusable UI components and application layout.

---

## Project Structure

**File:**

```text
architecture/project-structure.md
```

**Purpose:**

Documents the organization of frontend folders and files.

---

## Authentication Flow

**File:**

```text
flows/authentication-flow.md
```

**Purpose:**

Documents the Google sign-in flow and the session cookie authentication process.

---

## Onboarding Flow

**File:**

```text
flows/onboarding-flow.md
```

**Purpose:**

Documents the four-step clinic onboarding wizard.

---

## Super Admin Flow

**File:**

```text
flows/superadmin-flow.md
```

**Purpose:**

Documents what a `super_admin` can do in the application.

---

## Admin Flow

**File:**

```text
flows/admin-flow.md
```

**Purpose:**

Documents what an `admin` can do in the application.

---

## Clinic Admin Flow

**File:**

```text
flows/clinic-admin-flow.md
```

**Purpose:**

Documents what a `clinic_admin` can do in the application.

---

## Staff Flow

**File:**

```text
flows/staff-flow.md
```

**Purpose:**

Documents what a `staff` account can do.

The `staff` role is read-only.

---

## Backend Documentation

The backend documentation is available at:

```text
../../backend/docs/README.md
```

Reference:

[`../../backend/docs/README.md`](../../backend/docs/README.md)
