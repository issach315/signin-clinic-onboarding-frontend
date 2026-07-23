import { createApi } from "@reduxjs/toolkit/query/react";

import { api } from "../api/client";

/** Adapts the existing axios instance (with its envelope-unwrapping and
 * error-normalizing interceptors — see api/client.js) to RTK Query's
 * baseQuery contract, so every endpoint below still goes through the same
 * axios config (baseURL, withCredentials, response shape) instead of a
 * second, parallel fetch client. */
const axiosBaseQuery =
  () =>
  async ({ url, method = "get", data, params, headers }) => {
    try {
      const result = await api.request({ url, method, data, params, headers });
      return { data: result };
    } catch (err) {
      return {
        error: {
          status: err.status,
          message: err.message,
          errorCode: err.errorCode,
          details: err.details,
        },
      };
    }
  };

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Me", "Clinic", "ClinicList", "DashboardSummary", "Roster", "Installation", "Invoice", "User"],
  endpoints: () => ({}),
});
