# Staff Flow

## 1. Overview

The `staff` role is the **lowest-privilege role** in the application.

A staff user is:

* Scoped to a single clinic
* Read-only

The frontend renders the same onboarding wizard screens for `staff` as it does for other roles.

The frontend currently does **not** hide or disable edit controls for staff users.

If a staff user attempts to perform a write operation, the backend rejects the request with:

```text
403 Forbidden
```

The backend uses `require_clinic_operator` to enforce this restriction and rejects the `STAFF` role outright.

---

## 2. Access / Permissions

### Dashboard

**Access:** Yes

The staff user can access the Dashboard.

The Dashboard is scoped to the user's own clinic.

---

### View Own Clinic Data

**Access:** Yes

Staff users can view their own clinic's:

* Clinic details
* Staff roster
* Installation information
* Invoice information

---

### Edit Clinic Data

**Access:** No

Staff users cannot perform write operations such as:

* Edit staff roster
* Update installation checklist
* Upload or remove photos
* Generate invoices
* Perform go-live actions

The frontend controls remain visible and clickable.

When a staff user attempts any of these actions, the backend rejects the request with:

```text
403 Forbidden
```

---

### User Management

**Access:** No

Staff users cannot access user management functionality.

---

## 3. User Flow

```mermaid
flowchart TD
    A[Login] --> B["/dashboard (own clinic)"]
    B --> C["View onboarding wizard screens (read)"]
    C -.->|"Any write action"| D["403 Forbidden (backend)"]
```

### Flow Description

1. The staff user logs in.
2. The user accesses `/dashboard`.
3. The Dashboard displays the user's own clinic.
4. The staff user can open the onboarding wizard.
5. The onboarding screens are available in read-only practice.
6. If the staff user performs any write action, the backend rejects the request with `403 Forbidden`.

---

## 4. Main Screens

### `DashboardPage`

**Purpose:**

Allows the staff user to view the status of their own clinic.

**Main Action:**

* Open own clinic

---

### Onboarding Wizard

**Reference:**

[onboarding-flow.md](onboarding-flow.md)

**Purpose:**

Allows the staff user to view the onboarding workflow and related clinic information.

In practice, the wizard is **view-only** for staff users.

Edit actions remain visible in the UI, but the backend rejects those actions.

---

## 5. API Interaction

### View Clinic, Roster, Installation, and Invoice

**Method:**

```text
GET
```

**Endpoints:**

```text
/clinics/:id
/clinics/:id/staff
/clinics/:id/installation
/clinics/:id/invoice
```

**Purpose:**

Allows the staff user to view:

* Clinic information
* Staff roster
* Installation information
* Invoice information

These requests are allowed only for the user's own clinic.

---

### Write Operations

**Methods:**

```text
POST
PATCH
DELETE
```

**Endpoints:**

The same paths used for the corresponding resources:

```text
/clinics/:id
/clinics/:id/staff
/clinics/:id/installation
/clinics/:id/invoice
```

**Access:** No

Write operations are rejected with:

```text
403 Forbidden
```

The backend enforces this restriction through:

```text
require_clinic_operator
```

---

## Full API References

For complete endpoint and role-access details, see:

* [backend endpoints.md](../../../backend/docs/api/endpoints.md)
* [role-access.md](../../../backend/docs/api/role-access.md)

---

## 6. Flow Summary

The `staff` role is currently **read-only** and limited to the user's own clinic.

The frontend does not currently have client-side awareness of this read-only restriction.

There is no `hasRole` check that disables or hides roster and checklist editing controls specifically for the `staff` role.

As a result:

* Staff users can see edit controls.
* Staff users can click the edit controls.
* The frontend allows the action to be attempted.
* The backend rejects the write request.
* The staff user receives a `403 Forbidden` response.

The `403 Forbidden` response is currently the only signal that a staff user receives when an action is not permitted.

### UX Gap

This behavior is worth flagging to the team as a **UX gap**.

The frontend could improve the user experience by detecting the `staff` role and disabling or hiding actions that the user cannot perform, instead of allowing the user to attempt the action and receive a `403 Forbidden` response.
