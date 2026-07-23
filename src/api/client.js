import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // sends the httpOnly session cookie
  headers: { "Content-Type": "application/json" },
});

// Backend responses are one of:
//   { success, message, data }                — ApiResponse:      unwrap to `data`
//   { success, message, data, meta }           — PaginatedResponse: keep { data, meta }
//   { success: false, error: {...} }           — error, see the rejection handler
// Unwrapped here so callers never touch the envelope directly — but a
// paginated list still needs its `meta` (page/total), so it's kept as
// { data, meta } rather than flattened to just the array.
api.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body === "object" && "data" in body) {
      return "meta" in body ? { data: body.data, meta: body.meta } : body.data;
    }
    return body;
  },
  (error) => {
    const payload = error.response?.data;
    const message = payload?.error?.message || error.message || "Something went wrong.";
    const normalized = new Error(message);
    normalized.status = error.response?.status;
    normalized.errorCode = payload?.error?.error_code;
    normalized.details = payload?.error?.details;
    return Promise.reject(normalized);
  },
);

export function apiUrl(path) {
  return `${BASE_URL}${path}`;
}
