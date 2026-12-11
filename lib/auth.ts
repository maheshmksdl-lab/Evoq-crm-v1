export const AUTH_COOKIE = "crm_auth";

/**
 * End the session: clear the auth cookie the proxy checks, drop the local flag,
 * and do a full page load of /login. A full load (not router.push) also discards
 * the client router cache, so Back can't show pages from the logged-in session.
 */
export function logout() {
  document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  localStorage.removeItem(AUTH_COOKIE);
  window.location.replace("/login");
}
