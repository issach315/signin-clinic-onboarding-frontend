import { signInWithPopup } from "firebase/auth";

import { firebaseAuth, googleProvider } from "../../services/firebaseClient";
import { baseApi } from "../baseApi";

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query({
      query: () => ({ url: "/auth/me" }),
      providesTags: ["Me"],
    }),

    /** Runs the Google sign-in popup entirely client-side via Firebase, then
     * hands the resulting ID token to the backend, which verifies it and
     * issues our own httpOnly session cookie. `portal` ("common" or
     * "admin", which login page was used) is enforced server-side against
     * the account's actual role — see AuthService.authenticate. */
    firebaseLogin: build.mutation({
      async queryFn(portal = "common", _queryApi, _extraOptions, baseQuery) {
        try {
          const credential = await signInWithPopup(firebaseAuth, googleProvider);
          const idToken = await credential.user.getIdToken();
          return baseQuery({ url: "/auth/firebase/login", method: "post", data: { id_token: idToken, portal } });
        } catch (err) {
          return { error: { message: err.message, code: err.code } };
        }
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data: user } = await queryFulfilled;
          dispatch(baseApi.util.upsertQueryData("getMe", undefined, user));
        } catch {
          // login failed — getMe cache is left untouched, mutation's own error surfaces to the caller
        }
      },
    }),

    logout: build.mutation({
      query: () => ({ url: "/auth/logout", method: "post" }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          // Wipe every cached query/mutation result, not just "me" — same
          // intent as the old queryClient.clear() on logout.
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
  }),
});

export const { useGetMeQuery, useFirebaseLoginMutation, useLogoutMutation } = authApi;
