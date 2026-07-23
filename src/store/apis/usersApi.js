import { apiUrl } from "../../api/client";
import { baseApi } from "../baseApi";

export const usersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listUsers: build.query({
      query: (params) => ({ url: "/users", params }),
      providesTags: ["User"],
    }),

    provisionUser: build.mutation({
      query: (payload) => ({ url: "/users", method: "post", data: payload }),
      invalidatesTags: ["User"],
    }),

    updateUser: build.mutation({
      query: ({ userId, payload }) => ({ url: `/users/${userId}`, method: "patch", data: payload }),
      invalidatesTags: ["User"],
    }),

    deactivateUser: build.mutation({
      query: (userId) => ({ url: `/users/${userId}/deactivate`, method: "post" }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const reportsClinicsCsvUrl = () => apiUrl("/reports/clinics.csv");

export const { useListUsersQuery, useProvisionUserMutation, useUpdateUserMutation, useDeactivateUserMutation } =
  usersApi;
