# Installed Packages

This document lists the main packages used in the frontend application and their purpose.

## Core Framework

* **React** `^19.0.0` — Main UI library used throughout the application.
* **React DOM** `^19.0.0` — Renders the React application in the browser.

## Routing

* **React Router DOM** `^7.1.1` — Handles client-side routing, navigation, and protected routes.

## State Management

* **Redux Toolkit** `^2.5.0` — Manages application state and provides RTK Query for API data management.
* **React Redux** `^9.2.0` — Connects React components with the Redux store.

## HTTP / API

* **Axios** `^1.7.9` — Used for HTTP requests and backend API communication.

## Authentication

* **Firebase** `^12.16.0` — Used for Google Sign-In and Firebase authentication.

## Forms and Validation

* **React Hook Form** `^7.54.2` — Manages form state and form submission.
* **@hookform/resolvers** `^3.9.1` — Connects React Hook Form with validation libraries.
* **Zod** `^3.24.1` — Provides schema-based form and data validation.

## Maps

* **Leaflet** `^1.9.4` — Provides interactive map functionality.
* **React Leaflet** `^5.0.0` — Integrates Leaflet maps with React.

The application currently uses **OpenStreetMap tiles through Leaflet**. The `VITE_GOOGLE_MAPS_API_KEY` variable exists in `.env.example` but is not currently used.

## UI and Styling

* **Framer Motion** `^11.15.0` — Provides animations and UI transitions.
* **Heroicons React** `^2.2.0` — Provides reusable UI icons.
* **Tailwind CSS** `^3.4.17` — Used for utility-first styling and responsive UI design.
* **PostCSS** `^8.4.49` — Processes CSS during the build.
* **Autoprefixer** `^10.4.20` — Adds browser-specific CSS prefixes.

## Build Tools

* **Vite** `^6.0.7` — Development server and production build tool.
* **@vitejs/plugin-react** `^4.3.4` — Provides React support and Fast Refresh for Vite.

## Linting

* **ESLint** `^9.17.0` — Identifies code quality and linting issues.
* **@eslint/js** `^9.17.0` — Provides the base ESLint configuration.
* **eslint-plugin-react** `^7.37.3` — Provides React-specific linting rules.
* **eslint-plugin-react-hooks** `^5.1.0` — Validates React Hooks usage.
* **eslint-plugin-react-refresh** `^0.4.16` — Supports React Fast Refresh linting.
* **globals** `^15.14.0` — Provides global environment definitions for ESLint.

## Type Definitions

* **@types/react** `^19.0.2` — Provides React type definitions for editor IntelliSense.
* **@types/react-dom** `^19.0.2` — Provides React DOM type definitions.

The project is written in **JavaScript/JSX** and does not currently use TypeScript.

## Testing

There is currently **no testing framework or automated test files** configured in the frontend project.
