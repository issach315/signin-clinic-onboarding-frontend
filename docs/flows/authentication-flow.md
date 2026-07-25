# Authentication Flow

## 1. Overview

All sign-in happens through **Google** using the **Firebase client SDK**.

The frontend never manages authentication tokens directly. After the Firebase sign-in popup completes:

1. The Firebase ID token is sent to the backend.
2. The backend verifies the ID token.
3. The backend creates a server-side session.
4. The session is returned as an `httpOnly` session cookie.
5. All subsequent requests rely on the session cookie.

The frontend does not store or manage the Firebase ID token after the exchange.

For server-side authentication details, see:

[backend authentication-flow.md](../../../backend/docs/flows/authentication-flow.md)

---

## 2. Access / Permissions

### `/login`

**Access:** Public

Unauthenticated users can access the login page.

If a user is already signed in, they are redirected away from `/login`.

### Any Other Route

**Access:** Requires an authenticated session.

Users must have a valid authenticated session to access protected application routes.

---

## 3. User Flow

```mermaid
flowchart TD
    A["/login"] --> B["Click 'Sign in with Google'"]
    B --> C["Firebase popup (client-side)"]
    C -->|ID token| D["POST /auth/firebase/login"]
    D -->|"httpOnly session cookie"| E["getMe cache updated"]
    E --> F["Redirect to original destination or /onboarding/new"]
    F --> G{"Role check on target route?"}
    G -->|Allowed| H["Render page"]
    G -->|Not allowed| I["/forbidden"]
```

### Flow Description

1. The user opens `/login`.

2. The user clicks **Sign in with Google**.

3. Firebase opens the Google authentication popup on the client.

4. Firebase returns an ID token after successful authentication.

5. The frontend sends the ID token to:

   ```text
   POST /auth/firebase/login
   ```

6. The backend verifies the Firebase ID token.

7. The backend creates a server-side session.

8. The session is stored in an `httpOnly` session cookie.

9. The `getMe` cache is updated.

10. The user is redirected to:

    * The original requested destination, or
    * `/onboarding/new`

11. If the target route requires a role check:

    * The user is allowed to continue if the role is valid.
    * Otherwise, the user is redirected to `/forbidden`.

12. If access is allowed, the requested page is rendered.

---

## 4. Main Screens

### `Login`

**Purpose:**

Provides the Google sign-in entry point.

**Main Actions:**

* Click the **Sign in with Google** button
* Start the Firebase authentication popup

User-cancelled Firebase popup errors are ignored.

---

### `Forbidden`

**Purpose:**

Displayed when the authenticated user's role does not have permission to access the requested route.

**Main Action:**

* Provides a link back to `/onboarding/new`

---

## 5. API Interaction

### Fetch Current Session

**Method:**

```text
GET
```

**Endpoint:**

```text
/auth/me
```

**Purpose:**

Fetches the current authenticated session.

The response drives:

```text
useAuth().isAuthenticated
```

If the API returns:

```text
401
```

the user is considered signed out.

---

### Exchange Firebase ID Token

**Method:**

```text
POST
```

**Endpoint:**

```text
/auth/firebase/login
```

**Purpose:**

* Receives the Firebase ID token
* Verifies the token server-side
* Creates the server-side session
* Sets the `httpOnly` session cookie

---

### Sign Out

**Method:**

```text
POST
```

**Endpoint:**

```text
/auth/logout
```

**Purpose:**

* Destroys the server-side session
* Clears the session cookie
* Clears the entire RTK Query cache

The RTK Query cache is cleared using:

```text
baseApi.util.resetApiState()
```

This clears the complete RTK Query cache, not just the authentication state.

---

## Full API Reference

For complete endpoint details, see:

[backend endpoints.md](../../../backend/docs/api/endpoints.md)

---

## 6. Flow Summary

Authentication uses a simple **Firebase popup + one API call** flow.

The frontend does **not** maintain authentication tokens.

There is:

* No client-held authentication token
* No client-side token refresh logic
* No explicit client-side token expiry handling

Authentication state is determined by the session cookie.

If the next call to:

```text
GET /auth/me
```

fails, for example with a `401` response, the user is considered signed out.

### Logout Behavior

When the user logs out:

1. The server-side session is destroyed.
2. The session cookie is cleared.
3. The entire RTK Query cache is cleared using:

```text
baseApi.util.resetApiState()
```

The logout process therefore clears the complete RTK Query cache rather than only clearing the authentication slice.
