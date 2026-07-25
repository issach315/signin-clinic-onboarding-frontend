# Admin Flow

## 1. Overview

The `admin` role has the same UI reach as `super_admin`.

This means the admin has:

- Full visibility across all clinics
- Access to user management

There is one exception enforced server-side:

> Only `super_admin` may deactivate a user.

The frontend does not restrict the deactivate button for admins. The backend is responsible for enforcing this permission.

---

## 2. Access / Permissions

### Dashboard — All Clinics

**Access:** Yes

The admin can view all clinics across the application.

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

**Access:** No

The deactivate button is visible to the admin in the UI, but the backend rejects the request.

The API returns:

```text
403 Forbidden
```

Only `super_admin` is allowed to deactivate a user.

---

## 3. User Flow

```mermaid
flowchart TD
    A[Login] --> B["/dashboard (all clinics)"]
    B --> C["New clinic → onboarding wizard"]
    B --> D["Users → /admin/users"]
    D --> E["Provision / edit role"]
    D -.->|"Deactivate attempt"| F["403 Forbidden (backend)"]
```

The flow allows the admin to:

1. Log in to the application.
2. Access `/dashboard` with visibility across all clinics.
3. Create a new clinic and enter the onboarding wizard.
4. Navigate to Users at `/admin/users`.
5. Provision users or edit user roles.
6. Attempting to deactivate a user results in a `403 Forbidden` response from the backend.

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

User deactivation is blocked server-side for the `admin` role.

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

Returns the list of all clinics.

For the `admin` role, this API is **not clinic-scoped**.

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

## Full API References

For the complete API endpoint documentation, refer to:

- [backend endpoints.md](../../../backend/docs/api/endpoints.md)
- [role-access.md](../../../backend/docs/api/role-access.md)

---

## 6. Flow Summary

Functionally, the `admin` role is identical to `super_admin` in the UI.

The frontend does **not** hide the deactivate button for the `admin` role.

Instead, the application relies entirely on the backend authorization check:

```text
require_roles(SUPER_ADMIN)
```

When an admin attempts to deactivate a user, the backend authorization check rejects the request and returns:

```text
403 Forbidden
```

Therefore:

- `admin` has full UI visibility across all clinics.
- `admin` can create new clinics.
- `admin` can access the onboarding wizard for any clinic.
- `admin` can access `/admin/users`.
- `admin` can provision users.
- `admin` can edit user roles.
- `admin` cannot deactivate users.
- The deactivate button remains visible in the frontend.
- The backend enforces the restriction using `require_roles(SUPER_ADMIN)`.
- The backend returns `403 Forbidden` when an admin attempts to deactivate a user.
