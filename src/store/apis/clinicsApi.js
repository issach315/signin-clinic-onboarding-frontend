import { baseApi } from "../baseApi";

export const clinicsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    suggestShortCode: build.query({
      query: (name) => ({ url: "/clinics/short-code-suggestion", params: { name } }),
    }),

    createClinic: build.mutation({
      query: (payload) => ({ url: "/clinics", method: "post", data: payload }),
      invalidatesTags: ["ClinicList", "DashboardSummary"],
    }),

    listClinics: build.query({
      query: (params) => ({ url: "/clinics", params }),
      providesTags: ["ClinicList"],
    }),

    getClinic: build.query({
      query: (clinicId) => ({ url: `/clinics/${clinicId}` }),
      providesTags: (_result, _error, clinicId) => [{ type: "Clinic", id: clinicId }],
    }),

    goLiveClinic: build.mutation({
      query: (clinicId) => ({ url: `/clinics/${clinicId}/go-live`, method: "post" }),
      invalidatesTags: (_result, _error, clinicId) => [
        { type: "Clinic", id: clinicId },
        "ClinicList",
        "DashboardSummary",
      ],
    }),
  }),
});

export const {
  useSuggestShortCodeQuery,
  useCreateClinicMutation,
  useListClinicsQuery,
  useGetClinicQuery,
  useGoLiveClinicMutation,
} = clinicsApi;
