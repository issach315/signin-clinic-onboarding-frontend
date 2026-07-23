import { baseApi } from "../baseApi";

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getDashboardSummary: build.query({
      query: (clinicId) => ({ url: "/dashboard/summary", params: clinicId ? { clinic_id: clinicId } : {} }),
      providesTags: ["DashboardSummary"],
    }),
  }),
});

export const { useGetDashboardSummaryQuery } = dashboardApi;
