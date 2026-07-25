# Super Admin Flow

## 1. Overview

The `super_admin` role is the **highest-privilege role** in the application.

From a UI perspective, `super_admin` has the same screens as the `admin` role.

The main difference is that `super_admin` can **deactivate other users**.

This permission is enforced by the backend.

The deactivate button is visible to both `super_admin` and `admin`, but the backend API allows only `super_admin` to successfully perform the operation. Requests from `admin` are rejected.

---

## 2. Access / Permissions

### Dashboard

**Access:** Yes

The super admin can view all clinics across the application.

---

### Create New Clinic

**Access:** Yes

The super admin can create a new clinic and start the onboarding process.

---

### Onboarding Wizard

**Access:** Yes

The super admin can access and complete the onboarding wizard for any clinic.

The super admin has full read/write access to the onboarding workflow.

For more information, see:

[onboarding-flow.md](onboarding-flow.md)

---

### User Management

**Route:**

```text id="1s3zy1"
/admin/users
```

**Access:** Yes

The super admin can access user management functionality.

The super admin can:

* Provision users
* Change user roles
* Deactivate users

---

### Deactivate a User

**Access:** Yes

The super admin is the only role allowed to deactivate users.

The deactivate action is available through the backend API:

```text id="o8wz1e"
POST /users/:id/deactivate
```

The backend allows this operation only for the `super_admin` role.

---

### Reports / CSV Export

**Access:** Yes

The super admin has access to reports and CSV export through the backend endpoint.

There is currently **no dedicated UI link** for this functionality.

---

## 3. User Flow

```mermaid id="t8w4u2"
flowchart TD
    A[Login] --> B["/dashboard (all clinics)"]
    B --> C["New clinic → onboarding wizard"]
    B --> D["Users → /admin/users"]
    D --> E["Provision / edit role / deactivate"]
```

### Flow Description

1. The super admin logs in.
2. The user accesses `/dashboard`.
3. The dashboard displays all clinics.
4. The super admin can:

   * Search clinics
   * Open any clinic
   * Start a new clinic
5. The super admin can start the onboarding wizard for a new clinic.
6. The super admin can navigate to `/admin/users`.
7. From the Users page, the super admin can:

   * Provision users
   * Edit user roles
   * Deactivate users

---

## 4. Main Screens

### `DashboardPage`

**Purpose:**

Allows the super admin to view and search all clinics.

**Main Actions:**

* Search clinics
* Paginate clinic results
* Open any clinic
* Start a new clinic

---

### Onboarding Wizard

**Reference:**

[onboarding-flow.md](onboarding-flow.md)

**Purpose:**

Allows the super admin to manage the complete onboarding workflow for any clinic.

**Access:**

* Full read access
* Full write access
* Applies to any clinic

---

### `UsersPage`

**Purpose:**

Provides internal user management.

**Main Actions:**

* Provision users
* Change user roles
* Deactivate users

---

## 5. API Interaction

### List All Clinics

**Method:**

```text id="h1xv7j"
GET
```

**Endpoint:**

```text id="x8p4qf"
/clinics
```

**Purpose:**

Returns all clinics.

The request is **not clinic-scoped** for the `super_admin` role.

---

### List Users

**Method:**

```text id="7u6n2v"
GET
```

**Endpoint:**

```text id="6j9y5c"
/users
```

**Purpose:**

Provides the list of users for user management.

---

### Provision User

**Method:**

```text id="a8k0h3"
POST
```

**Endpoint:**

```text id="k9p4r2"
/users
```

**Purpose:**

Creates or provisions a user.

---

### Update User

**Method:**

```text id="v2m6q8"
PATCH
```

**Endpoint:**

```text id="c7n5x1"
/users/:id
```

**Purpose:**

Updates user information, including:

* Role
* Name
* Clinic assignment

---

### Deactivate User

**Method:**

```text id="e3f7m9"
POST
```

**Endpoint:**

```text id="p5q8z2"
/users/:id/deactivate
```

**Purpose:**

Deactivates a user.

This operation is permitted only for the `super_admin` role by the backend.

---

## Full API References

For complete endpoint and role-access details, see:

* [backend endpoints.md](../../../backend/docs/api/endpoints.md)
* [role-access.md](../../../backend/docs/api/role-access.md)

---

## 6. Flow Summary

The `super_admin` role does not have a separate UI from the `admin` role.

Both roles see the same screens and have the same UI-level access.

The key difference is enforced entirely by the backend.

The `super_admin` can successfully call:

```text id="8a1y2z"
POST /users/:id/deactivate
```

The `admin` role cannot successfully perform the same operation.

Therefore, the primary difference between `super_admin` and `admin` is:

* `super_admin` — Can deactivate users
* `admin` — Cannot deactivate users

The backend is responsible for enforcing this difference.
