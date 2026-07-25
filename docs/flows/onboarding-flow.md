# Onboarding Flow

## 1. Overview

The onboarding flow is the core business flow of the application.

It takes a new clinic from its initial details through to a **paid installation invoice** in four steps.

Any authenticated user can navigate through the onboarding wizard. However, clinic-scoping and edit permissions are enforced by the backend.

For role and access details, see:

[role-access.md](../../../backend/docs/api/role-access.md)

---

## 2. Access / Permissions

### Start New Clinic

**Route:**

```text
/onboarding/new
```

**Access:** Any authenticated user can reach the route.

However, the **New clinic** link on the Dashboard is shown only to:

- `super_admin`
- `admin`

---

### Staff Logins Step

**Access:** Any authenticated user can reach the route.

However, roster edits are rejected server-side for the:

- `staff` role

---

### Go-Live Confirmation

**Access:** Any authenticated user

The Go-Live confirmation screen is **read-only**.

---

### Installation Checklist and Invoice

**Access:** Any authenticated user can reach the route.

However, checklist, photo, and invoice write operations are rejected server-side for the:

- `staff` role

---

## 3. User Flow

```mermaid id="c0akgl"
flowchart TD
    A["Dashboard: New clinic"] --> B["Step 1: Clinic Details"]
    B -->|"POST /clinics"| C["Step 2: Staff Logins"]
    C -->|"roster CRUD"| D["POST /clinics/:id/go-live"]
    D --> E["SetupProgress animation"]
    E --> F["Step 3: Go Live confirmation"]
    F --> G["Step 4: Installation checklist"]
    G -->|"checklist + 3 photos complete"| H["POST /clinics/:id/invoice"]
    H --> I["InvoicedCard"]
    I --> J["Back to Dashboard"]
```

The onboarding workflow follows four main steps:

1. **Clinic Details**
2. **Staff Logins**
3. **Go Live Confirmation**
4. **Installation Checklist and Invoice**

The flow proceeds only after the required server-side operations for each stage are completed.

---

## 4. Main Screens

### `ClinicDetailsPage`

**Purpose:**

Captures the clinic's initial information.

**Main Actions:**

- Search for a location
- Pin a location
- Use GPS lookup
- Edit the clinic short code
- Balance the role split
- Save a draft
- Submit clinic details

The page captures:

- Clinic identity
- Location
- Staffing plan
- Contact information

---

### `StaffLoginsPage`

**Purpose:**

Builds the staff readiness roster.

**Main Actions:**

- Add a row
- Fill remaining rows
- Edit staff name
- Edit phone number
- Edit designation
- Edit department
- Toggle enrollment status
- Delete a row
- Export CSV
- Go live

---

### `GoLivePage`

**Purpose:**

Confirms that the clinic has successfully gone live.

**Behavior:**

- Read-only screen
- Allows the user to proceed to installation

---

### `InstallationPage`

**Purpose:**

Handles the field-operations checklist, proof photos, and invoice generation.

**Main Actions:**

- Toggle checklist items
- Upload standee photo
- Remove standee photo
- Upload monitor photo
- Remove monitor photo
- Upload group photo
- Remove group photo
- Generate invoice

---

### `InvoicedCard`

**Location:**

Rendered inline within `InstallationPage`.

**Purpose:**

Displays the post-invoice summary.

**Main Actions:**

- View invoice number
- View invoice total
- Return to Dashboard

---

## 5. API Interaction

### Suggest Short Code

**Method:**

```text
GET
```

**Endpoint:**

```text
/clinics/short-code-suggestion
```

**Purpose:**

Automatically derives a suggested short code from the clinic name.

---

### Search Location

**Method:**

```text
GET
```

**Endpoint:**

```text
/locations/search
```

**Purpose:**

Provides autocomplete suggestions for the location field.

---

### Create Clinic

**Method:**

```text
POST
```

**Endpoint:**

```text
/clinics
```

**Purpose:**

Submits Step 1 and creates the clinic.

---

### Fetch Clinic

**Method:**

```text
GET
```

**Endpoint:**

```text
/clinics/:id
```

**Purpose:**

Fetches clinic information used across Steps 2–4.

---

### List Roster

**Method:**

```text
GET
```

**Endpoint:**

```text
/clinics/:id/staff
```

**Purpose:**

Retrieves the staff roster for Step 2.

---

### Add / Fill / Update / Delete Roster Rows

**Methods:**

```text
POST
PATCH
DELETE
```

**Endpoint Pattern:**

```text
/clinics/:id/staff*
```

**Purpose:**

Manages staff roster records during Step 2.

Operations include:

- Add roster rows
- Fill remaining roster rows
- Update roster rows
- Delete roster rows

---

### Go Live

**Method:**

```text
POST
```

**Endpoint:**

```text
/clinics/:id/go-live
```

**Purpose:**

Transitions the clinic to:

```text
live
```

It also creates the installation record.

---

### Get Installation

**Method:**

```text
GET
```

**Endpoint:**

```text
/clinics/:id/installation
```

**Purpose:**

Retrieves installation information for Step 4.

---

### Update Checklist

**Method:**

```text
PATCH
```

**Endpoint:**

```text
/clinics/:id/installation/checklist
```

**Purpose:**

Updates the installation checklist during Step 4.

The frontend uses an **optimistic update** for this operation.

---

### Upload / Remove Photos

**Methods:**

```text
POST
DELETE
```

**Endpoint Pattern:**

```text
/clinics/:id/installation/photos/*
```

**Purpose:**

Handles installation proof photos during Step 4.

This includes uploading and removing the required installation photos.

---

### Get / Generate Invoice

**Methods:**

```text
GET
POST
```

**Endpoint:**

```text
/clinics/:id/invoice
```

**Purpose:**

Retrieves or generates the clinic's invoice and completes the final onboarding step.

---

## Full API Reference

For request and response shapes and authentication requirements, see:

[backend endpoints.md](../../../backend/docs/api/endpoints.md)

---

## 6. Flow Summary

The onboarding process consists of **four linear steps**.

The flow follows the clinic stages:

```text
draft/roster_pending → live → installed
```

These stages mirror the application's `ClinicStage`.

Each step is gated by the **previous step's server-confirmed state** rather than relying only on client-side navigation.

For example, the invoice button remains disabled until:

- The installation checklist is completed and persisted.
- All three required photos are actually persisted.

The required photos are:

1. Standee photo
2. Monitor photo
3. Group photo

The Step 1 clinic draft is cached locally using:

```text
onboardingDraft.js
```

The draft is stored in:

```text
localStorage
```

This allows an interrupted clinic creation process to be resumed **before any server-side clinic record exists**.

Overall, the onboarding flow ensures that clinic progress is based on server-confirmed state, while `localStorage` provides temporary persistence for an incomplete Step 1 draft.
