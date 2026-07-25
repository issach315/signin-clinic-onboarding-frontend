# Project Structure

## Tree

```text
frontend/
├── src/
│   ├── api/
│   │   └── client.js              # single axios instance (withCredentials, envelope unwrap)
│   ├── components/
│   │   ├── common/                # ErrorBanner, EmptyState, SetupProgress
│   │   ├── layout/                # AppNav, PageHeader, StepIndicator
│   │   ├── map/                   # LocationMap (Leaflet)
│   │   └── ui/                    # Button, Modal, ConfirmDialog, Pagination, SearchInput, Skeleton, Spinner
│   ├── hooks/                     # useAuth, useDebouncedValue, useToast
│   ├── layouts/                   # AuthLayout, OnboardingLayout
│   ├── pages/
│   │   ├── onboarding/            # ClinicDetailsPage, StaffLoginsPage, GoLivePage, InstallationPage, InvoicedCard
│   │   ├── DashboardPage.jsx
│   │   ├── Login.jsx
│   │   ├── UsersPage.jsx
│   │   ├── Forbidden.jsx
│   │   └── NotFound.jsx
│   ├── routes/
│   │   └── ProtectedRoute.jsx     # auth + role route guard
│   ├── services/                  # firebaseClient, geocodingService, geolocationService
│   ├── store/
│   │   ├── apis/                  # one RTK Query endpoint file per backend resource
│   │   ├── baseApi.js             # createApi + axiosBaseQuery + tagTypes
│   │   ├── index.js               # configureStore
│   │   └── onboardingDraft.js     # localStorage draft helpers (not Redux state)
│   ├── styles/
│   │   └── index.css              # Tailwind entry
│   ├── types/
│   │   └── index.js               # JSDoc @typedef mirrors of backend schemas
│   ├── utils/                     # format.js, validation.js
│   ├── App.jsx                    # route table
│   └── main.jsx                   # app bootstrap (Provider, ToastProvider, BrowserRouter)
├── public/
├── index.html
├── package.json
├── vite.config.js                 # dev proxy: /api → http://127.0.0.1:8000
├── tailwind.config.js
├── eslint.config.js
├── Dockerfile / nginx.conf.template
├── vercel.json                    # /api/* rewrite to Railway backend
└── railway.json
```

## Folder Reference

| Folder/File | Purpose |
|---|---|
| `src/api` | Single Axios instance used by RTK Query's base query |
| `src/components` | Reusable presentational components, grouped by concern (`common`, `layout`, `map`, `ui`) |
| `src/hooks` | Cross-cutting React hooks (auth, debounce, toast) |
| `src/layouts` | Route-level page shells rendered via `<Outlet/>` |
| `src/pages` | Routed page components; `pages/onboarding` holds the 4-step wizard |
| `src/routes` | Route guard component (`ProtectedRoute`) |
| `src/services` | Thin wrappers over browser/third-party APIs (Firebase, geocoding, geolocation) |
| `src/store` | Redux store; all server state lives in RTK Query (`store/apis`) |
| `src/styles` | Global Tailwind CSS entry point |
| `src/types` | JSDoc type hints, manually kept in sync with backend Pydantic schemas |
| `src/utils` | Pure formatting/validation helpers |

## Notable Conventions

- **No hand-written Redux slices** — `store/index.js` wires in only the RTK Query reducer; all fetched data lives in the API cache.
- **Route-level code splitting** — every page is `React.lazy`-loaded in `App.jsx`.
- **Role gating happens in two places**: `ProtectedRoute roles={[...]}` at the route level (only `/admin/users` is restricted this way) and `hasRole()` checks inline in components (e.g., the "New clinic" link in `AppNav`/`DashboardPage`). Clinic-level and staff read-only restrictions are enforced by the backend, not the frontend.
