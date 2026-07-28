# Admin Flow

## 1. Overview

`admin` is the sole top-level role in the application — there is no separate super-admin tier. Admin has full visibility across all clinics, full access to user management, and can deactivate users.

---

## 2. Access / Permissions

### Dashboard — All Clinics

**Access:** Yes

The admin can view all clinics across the application, at `/dashboard/admin` (also reachable at the vanity alias `/dashboard/superadmin`).

### Create New Clinic

**Access:** Yes

The admin can create a new clinic.

### Onboarding Wizard — Any Clinic

**Access:** Yes

The admin can access and complete the onboarding wizard for any clinic.

### User Management

**Route:**

```text
/admin/users
```

**Access:** Yes

The admin can access user management functionality.

### Deactivate a User

**Access:** Yes

The admin is the only role permitted to deactivate a user; the backend enforces this via `require_roles(ADMIN)` on the deactivate endpoint.

---

## 3. User Flow

```mermaid
flowchart TD
    A[Login at /login/admin] --> B["/dashboard/admin (all clinics)"]
    B --> C["New clinic → onboarding wizard"]
    B --> D["Users → /admin/users"]
    D --> E["Provision / edit role / deactivate"]
```

The flow allows the admin to:

1. Log in via `/login` or `/login/admin` (same shared login component; `/login/superadmin` is a vanity alias for the same flow).
2. Land on `/dashboard/admin` with visibility across all clinics.
3. Create a new clinic and enter the onboarding wizard.
4. Navigate to Users at `/admin/users`.
5. Provision users, edit user roles, or deactivate a user.

---

## 4. Main Screens

### `DashboardPage`

**Purpose:**

View and search all clinics.

**Main Actions:**

- Search clinics
- Paginate clinic results
- Open any clinic
- Start a new clinic

---

### Onboarding Wizard

**Reference:**

[onboarding-flow.md](onboarding-flow.md)

**Purpose:**

Allows the admin to manage the onboarding process for any clinic.

**Access:**

- Full read access
- Full write access
- Applies to any clinic

---

### `UsersPage`

**Purpose:**

Manage internal users.

**Main Actions:**

- Provision users
- Change user roles
- Deactivate users

---

## 5. API Interaction

### List All Clinics

**Method:**

```text
GET
```

**Endpoint:**

```text
/clinics
```

**Purpose:**

Returns the list of all clinics. For the `admin` role, this API is **not clinic-scoped**.

---

### List Users

**Method:**

```text
GET
```

**Endpoint:**

```text
/users
```

**Purpose:**

Provides user management functionality by returning the users available to the admin.

---

### Provision User

**Method:**

```text
POST
```

**Endpoint:**

```text
/users
```

**Purpose:**

Used for user management and provisioning users.

---

### Update User

**Method:**

```text
PATCH
```

**Endpoint:**

```text
/users/:id
```

**Purpose:**

Updates user information, including:

- Role
- Name
- Clinic assignment

---

### Deactivate User

**Method:**

```text
POST
```

**Endpoint:**

```text
/users/:id/deactivate
```

**Purpose:**

Deactivates a user. Permitted only for the `admin` role.

---

## Full API References

For the complete API endpoint documentation, refer to:

- [backend endpoints.md](../../../backend/docs/api/endpoints.md)
- [role-access.md](../../../backend/docs/api/role-access.md)

---

## 6. Flow Summary

- `admin` has full UI visibility across all clinics.
- `admin` can create new clinics.
- `admin` can access the onboarding wizard for any clinic.
- `admin` can access `/admin/users`.
- `admin` can provision users, edit user roles, and deactivate users.
- The backend enforces admin-only routes using `require_roles(ADMIN)`.
