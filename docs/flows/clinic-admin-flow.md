# Clinic Admin Flow

## 1. Overview

The `clinic_admin` role is scoped to a **single clinic**, identified by the user's `user.clinic_id`.

A `clinic_admin` can:

- Run the full onboarding wizard for their own clinic
- View and manage their own clinic's onboarding data

A `clinic_admin` cannot:

- View other clinics
- Manage users
- Create new clinics through the UI

The frontend does not implement clinic scoping itself.

The same `DashboardPage` and onboarding wizard components are rendered for every role. The backend is responsible for enforcing clinic access and rejects requests for clinics that do not belong to the user's `clinic_id`.

---

## 2. Access / Permissions

### Dashboard

**Access:** Yes

The clinic list is scoped to the user's own clinic by the backend.

The user can only see their own clinic.

---

### Create New Clinic

**Access:** No

The **New clinic** link is hidden from the `clinic_admin` UI.

This restriction is **not gated at the API level**. It is currently restricted only because there is no UI entry point available to the user.

---

### Onboarding Wizard — Own Clinic

**Access:** Yes

The clinic admin has full read/write access to the onboarding wizard for their own clinic.

This includes access to the clinic's onboarding workflow and related data.

---

### Onboarding Wizard — Other Clinics

**Access:** No

The backend rejects access to other clinics.

The API returns:

```text id="w2ej4c"
403 Forbidden
```

when the requested clinic does not belong to the user's `clinic_id`.

---

### User Management

**Route:**

```text id="1k7jwp"
/admin/users
```

**Access:** No

The route is protected by:

```jsx id="fl5v4w"
ProtectedRoute roles={["super_admin", "admin"]}
```

Since `clinic_admin` is not included in the allowed roles, the user is redirected to:

```text id="5v5t5m"
/forbidden
```

---

## 3. User Flow

```mermaid id="w8q1m4"
flowchart TD
    A[Login] --> B["/dashboard (own clinic only)"]
    B --> C["Open own clinic"]
    C --> D["Onboarding wizard: staff roster, checklist, invoice"]
    B -.->|"/admin/users"| E["/forbidden"]
```

### Flow Description

1. The clinic admin logs in.
2. The user is taken to `/dashboard`.
3. The dashboard displays only the user's own clinic.
4. The clinic admin opens their own clinic.
5. The user accesses the onboarding wizard.
6. The onboarding workflow includes:
   - Staff roster
   - Checklist
   - Invoice

7. If the clinic admin attempts to access `/admin/users`, the `ProtectedRoute` blocks the route.
8. The user is redirected to `/forbidden`.

---

## 4. Main Screens

### `DashboardPage`

**Purpose:**

Allows the clinic admin to view their own clinic.

**Main Actions:**

- Open own clinic

The **New clinic** link is not displayed for `clinic_admin`.

The clinic list is scoped to the user's own clinic by the backend.

---

### Onboarding Wizard

**Reference:**

[onboarding-flow.md](onboarding-flow.md)

**Purpose:**

Provides the complete onboarding workflow for the user's own clinic.

**Access:**

- Full read access
- Full write access
- Scoped only to the user's own clinic

---

## 5. API Interaction

### List Clinics

**Method:**

```text id="oz9w7w"
GET
```

**Endpoint:**

```text id="0p7q2w"
/clinics
```

**Purpose:**

Returns the list of clinics available to the user.

For `clinic_admin`, the backend returns **only the caller's own clinic**.

The clinic list is therefore automatically scoped by the backend.

---

### Roster / Checklist / Photo / Invoice Writes

**Methods:**

```text id="tqj7b1"
POST
PATCH
DELETE
```

**Endpoint Pattern:**

```text id="q8r9zq"
/clinics/:id/...
```

**Purpose:**

Used for writing onboarding-related clinic data, including:

- Staff roster
- Checklist
- Photos
- Invoice-related data

These operations are allowed only when:

```text id="5ohf9n"
:id == user's clinic_id
```

If the requested clinic ID does not match the user's `clinic_id`, the backend rejects the request.

---

## Full API References

For complete endpoint and role-access details, see:

- [backend endpoints.md](../../../backend/docs/api/endpoints.md)
- [role-access.md](../../../backend/docs/api/role-access.md)

---

## 6. Flow Summary

The `clinic_admin` uses the **same components as every other role**.

There is no separate UI component tree specifically created for `clinic_admin`.

Instead, access is narrowed entirely through **backend clinic scoping**.

The backend uses:

```text id="9ql6p1"
require_clinic_access
```

and:

```text id="c4u0ev"
require_clinic_operator
```

to enforce access to the user's clinic.

The key behavior is:

- `clinic_admin` can view only their own clinic.
- `clinic_admin` can run the full onboarding wizard for their own clinic.
- `clinic_admin` has full read/write access to their own clinic's onboarding workflow.
- `clinic_admin` cannot access other clinics.
- Requests for other clinics are rejected with `403 Forbidden`.
- The **New clinic** link is hidden.
- Creating a new clinic is not gated at the API level and is restricted only by the lack of a UI entry point.
- `clinic_admin` cannot access `/admin/users`.
- Access to `/admin/users` is restricted by `ProtectedRoute roles={["super_admin", "admin"]}`.
- Unauthorized access to `/admin/users` redirects the user to `/forbidden`.
- The frontend uses the same `DashboardPage` and onboarding wizard components for all roles.
- Clinic-level access control is enforced by the backend through `require_clinic_access` and `require_clinic_operator`.
