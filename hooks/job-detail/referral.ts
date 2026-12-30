// The code of a referral link (`?ref=` on a job details page). It is kept in
// this browser tab for that opening until the candidate applies, so it is still
// there after a detour through login or sign-up. It is sent with the
// application and never shown.

const VALID = /^[A-Za-z0-9_-]{1,64}$/;
const PREFIX = "job-portal:ref:";

const first = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value) || "";

const storage = (): Storage | null => {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
};

/** Keeps a valid code for the opening; anything else is ignored. */
export const rememberReferral = (
  opening: string | string[] | undefined,
  code: string | string[] | undefined
): void => {
  const key = first(opening);
  const value = first(code);
  if (!key || !VALID.test(value)) return;
  try {
    storage()?.setItem(PREFIX + key, value);
  } catch {
    // A browser that refuses storage: the application simply goes without a code.
  }
};

/** The code kept for the opening, or empty. */
export const referralFor = (opening: string | string[] | undefined): string => {
  const key = first(opening);
  if (!key) return "";
  try {
    const value = storage()?.getItem(PREFIX + key) || "";
    return VALID.test(value) ? value : "";
  } catch {
    return "";
  }
};

/** Drops the code once the application is in. */
export const forgetReferral = (opening: string | string[] | undefined): void => {
  const key = first(opening);
  if (!key) return;
  try {
    storage()?.removeItem(PREFIX + key);
  } catch {
    // Nothing to drop.
  }
};
