// Where the visitor came from: `utm_source`, `utm_medium` and `utm_campaign` of
// the address of any page. The first valid value of each is kept in this
// browser tab for the visit (a later page without them clears nothing), sent
// with an application under the same names, and never shown.
// Same structure as hooks/job-detail/referral.ts.

export const UTM_NAMES = ["utm_source", "utm_medium", "utm_campaign"] as const;
export type UtmName = (typeof UTM_NAMES)[number];
export type VisitSource = Partial<Record<UtmName, string>>;

/** The portal's rule for each value; it ignores any other value. */
export const UTM_VALID = /^[A-Za-z0-9_\-. ]{1,64}$/;
const PREFIX = "job-portal:";

const first = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value) || "";

const storage = (): Storage | null => {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
};

/** Keeps the valid values of a page address that are not kept yet. */
export const rememberVisitSource = (
  query: Record<string, string | string[] | undefined>
): void => {
  try {
    const store = storage();
    if (!store) return;
    UTM_NAMES.forEach((name) => {
      const value = first(query[name]);
      if (UTM_VALID.test(value) && !store.getItem(PREFIX + name)) {
        store.setItem(PREFIX + name, value);
      }
    });
  } catch {
    // A browser that refuses storage: the application simply goes without them.
  }
};

/** The values kept for this visit; a name without a valid value is left out. */
export const visitSource = (): VisitSource => {
  const source: VisitSource = {};
  try {
    const store = storage();
    if (!store) return source;
    UTM_NAMES.forEach((name) => {
      const value = store.getItem(PREFIX + name) || "";
      if (UTM_VALID.test(value)) source[name] = value;
    });
  } catch {
    // Nothing kept.
  }
  return source;
};
