/**
 * Client-side access to private client demos (/work/private/:slug).
 *
 * This keeps casual visitors and search engines out, but the gated content
 * still ships in the page bundle. It is not a substitute for server-side auth
 * and must not guard anything that truly can't leak.
 *
 * Access is per browser tab session: once unlocked, every private demo opens
 * without asking again until the tab is closed.
 */

const STORAGE_KEY = "private-demo-auth"
const PASSWORD = "user-centric"

export function hasPrivateAccess(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "true"
  } catch {
    return false
  }
}

/** Checks the password and, if it matches, remembers access for the session. */
export function unlockPrivateAccess(password: string): boolean {
  if (password.trim() !== PASSWORD) return false
  try {
    sessionStorage.setItem(STORAGE_KEY, "true")
  } catch {
    // Storage blocked (private mode etc.): access lasts for this page view only.
  }
  return true
}
