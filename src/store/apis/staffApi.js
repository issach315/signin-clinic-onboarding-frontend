import { apiUrl } from "../../api/client";
import { baseApi } from "../baseApi";

export const staffApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listRoster: build.query({
      query: (clinicId) => ({ url: `/clinics/${clinicId}/staff` }),
      providesTags: (_result, _error, clinicId) => [{ type: "Roster", id: clinicId }],
    }),

    rosterStats: build.query({
      query: (clinicId) => ({ url: `/clinics/${clinicId}/staff/stats` }),
      providesTags: (_result, _error, clinicId) => [{ type: "Roster", id: clinicId }],
    }),

    addStaffRow: build.mutation({
      query: (clinicId) => ({ url: `/clinics/${clinicId}/staff`, method: "post", data: {} }),
      invalidatesTags: (_result, _error, clinicId) => [{ type: "Roster", id: clinicId }],
    }),

    fillRemainingRows: build.mutation({
      query: (clinicId) => ({ url: `/clinics/${clinicId}/staff/fill`, method: "post" }),
      invalidatesTags: (_result, _error, clinicId) => [{ type: "Roster", id: clinicId }],
    }),

    updateStaffRow: build.mutation({
      query: ({ clinicId, staffId, payload }) => ({
        url: `/clinics/${clinicId}/staff/${staffId}`,
        method: "patch",
        data: payload,
      }),
      invalidatesTags: (_result, _error, { clinicId }) => [{ type: "Roster", id: clinicId }],
    }),

    deleteStaffRow: build.mutation({
      query: ({ clinicId, staffId }) => ({ url: `/clinics/${clinicId}/staff/${staffId}`, method: "delete" }),
      invalidatesTags: (_result, _error, { clinicId }) => [{ type: "Roster", id: clinicId }],
    }),
  }),
});

export const rosterCsvUrl = (clinicId) => apiUrl(`/clinics/${clinicId}/staff/export.csv`);

export const {
  useListRosterQuery,
  useRosterStatsQuery,
  useAddStaffRowMutation,
  useFillRemainingRowsMutation,
  useUpdateStaffRowMutation,
  useDeleteStaffRowMutation,
} = staffApi;
