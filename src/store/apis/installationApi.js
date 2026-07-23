import { baseApi } from "../baseApi";

export const installationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getInstallation: build.query({
      query: (clinicId) => ({ url: `/clinics/${clinicId}/installation` }),
      providesTags: (_result, _error, clinicId) => [{ type: "Installation", id: clinicId }],
    }),

    updateChecklist: build.mutation({
      query: ({ clinicId, payload }) => ({
        url: `/clinics/${clinicId}/installation/checklist`,
        method: "patch",
        data: payload,
      }),
      // Optimistic update: flip the checkbox (and the derived progress count)
      // in the cache immediately instead of waiting for the round trip, then
      // roll back if the PATCH fails. invalidatesTags still reconciles the
      // cache with the server's response once it arrives.
      async onQueryStarted({ clinicId, payload }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          installationApi.util.updateQueryData("getInstallation", clinicId, (draft) => {
            for (const [key, value] of Object.entries(payload)) {
              if (value !== null && value !== undefined) draft[key] = value;
            }
            const checks = ["qr_done", "standee_done", "monitor_done", "enrol_done", "handover_done"];
            draft.done_count = checks.filter((key) => draft[key]).length;
            draft.is_checklist_complete = draft.done_count === checks.length;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      invalidatesTags: (_result, _error, { clinicId }) => [{ type: "Installation", id: clinicId }],
    }),

    uploadPhoto: build.mutation({
      query: ({ clinicId, shotKey, file }) => {
        const form = new FormData();
        form.append("file", file);
        return {
          url: `/clinics/${clinicId}/installation/photos/${shotKey}`,
          method: "post",
          data: form,
          headers: { "Content-Type": "multipart/form-data" },
        };
      },
      invalidatesTags: (_result, _error, { clinicId }) => [{ type: "Installation", id: clinicId }],
    }),

    removePhoto: build.mutation({
      query: ({ clinicId, shotKey }) => ({
        url: `/clinics/${clinicId}/installation/photos/${shotKey}`,
        method: "delete",
      }),
      invalidatesTags: (_result, _error, { clinicId }) => [{ type: "Installation", id: clinicId }],
    }),

    uploadGroupPhoto: build.mutation({
      query: ({ clinicId, file }) => {
        const form = new FormData();
        form.append("file", file);
        return {
          url: `/clinics/${clinicId}/installation/photos/group`,
          method: "post",
          data: form,
          headers: { "Content-Type": "multipart/form-data" },
        };
      },
      invalidatesTags: (_result, _error, { clinicId }) => [{ type: "Installation", id: clinicId }],
    }),

    removeGroupPhoto: build.mutation({
      query: ({ clinicId, photoId }) => ({
        url: `/clinics/${clinicId}/installation/photos/group/${photoId}`,
        method: "delete",
      }),
      invalidatesTags: (_result, _error, { clinicId }) => [{ type: "Installation", id: clinicId }],
    }),
  }),
});

export const {
  useGetInstallationQuery,
  useUpdateChecklistMutation,
  useUploadPhotoMutation,
  useRemovePhotoMutation,
  useUploadGroupPhotoMutation,
  useRemoveGroupPhotoMutation,
} = installationApi;
