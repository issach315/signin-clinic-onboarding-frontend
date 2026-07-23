import { baseApi } from "../baseApi";

export const invoicesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getInvoice: build.query({
      query: (clinicId) => ({ url: `/clinics/${clinicId}/invoice` }),
      providesTags: (_result, _error, clinicId) => [{ type: "Invoice", id: clinicId }],
    }),

    generateInvoice: build.mutation({
      query: (clinicId) => ({ url: `/clinics/${clinicId}/invoice`, method: "post" }),
      invalidatesTags: (_result, _error, clinicId) => [{ type: "Invoice", id: clinicId }],
    }),
  }),
});

export const { useGetInvoiceQuery, useGenerateInvoiceMutation } = invoicesApi;
