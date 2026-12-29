import { readToken } from "@/services/clientService";

/**
 * The lead flow verifies the number on the quotes page, before the quotes show
 * ("Before You Insure"). The onboarding marks it as it hands off; the quotes
 * page asks while the visitor has no login, and clears it once verified.
 */
const KEY = "netra_phone_check";

/** The onboarding is handing off to the quotes page (lead flow). */
export function markPhoneCheck(): void {
  try {
    window.sessionStorage.setItem(KEY, "1");
  } catch {
    // Storage blocked: the quotes page shows as for any visitor.
  }
}

/** The quotes page should verify the number first: marked, and not signed in. */
export function needsPhoneCheck(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === "1" && !readToken();
  } catch {
    return false;
  }
}

/** Verified (or the check is no longer needed). */
export function clearPhoneCheck(): void {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
