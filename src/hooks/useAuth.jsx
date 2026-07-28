import { useCallback, useMemo } from "react";

import { useFirebaseLoginMutation, useGetMeQuery, useLogoutMutation } from "../store/apis/authApi";

/** Backed entirely by RTK Query's cache (see store/apis/authApi.js) — no
 * context/provider needed, every call to this hook reads/writes the same
 * "getMe" cache entry through the Redux store. */
export function useAuth() {
  const { data: user, isLoading, isError } = useGetMeQuery();
  const [loginTrigger, { isLoading: isLoggingIn, error: loginError }] = useFirebaseLoginMutation();
  const [logoutTrigger] = useLogoutMutation();

  const login = useCallback((portal = "common") => loginTrigger(portal).unwrap(), [loginTrigger]);
  const logout = useCallback(() => logoutTrigger().unwrap(), [logoutTrigger]);

  return useMemo(
    () => ({
      user: isError ? null : user,
      isLoading,
      isAuthenticated: Boolean(user) && !isError,
      login,
      isLoggingIn,
      loginError,
      logout,
      hasRole: (...roles) => Boolean(user) && roles.includes(user.role),
    }),
    [user, isLoading, isError, login, isLoggingIn, loginError, logout],
  );
}
