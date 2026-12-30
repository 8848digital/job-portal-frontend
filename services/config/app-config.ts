const stripTrailingSlash = (url: string) => url.replace(/\/+$/, "");

// Set by next.config.js when the server has PORTAL_URL: the browser then calls
// this site only (pages/api/portal), and neither the portal's address nor its
// path is part of the code sent to it. The value is compared in place each time,
// so that the build leaves the unused branch out.

// NEXT_PUBLIC_* values must be read with literal `process.env.X` access so
// Next.js can inline them at build time. Defaults keep the app working when no
// .env is present; see .env.example.
export const CONSTANTS = {
  API_BASE_URL: process.env.PORTAL_PROXY === "1" ? "" : stripTrailingSlash(
    process.env.NEXT_PUBLIC_API_BASE_URL || "https://careersportal.8848digital.com"
  ),
  API_MANDATE_PARAMS: process.env.PORTAL_PROXY === "1" ? "/api/portal" :
    process.env.NEXT_PUBLIC_API_MANDATE_PARAMS || "/api/method/job_portal.sdk.api",
  VERSION: process.env.NEXT_PUBLIC_API_VERSION || "v2",
  SITE_URL: stripTrailingSlash(
    process.env.NEXT_PUBLIC_SITE_URL || (typeof window === "undefined" ? "" : window.location.origin)
  ),
  // Address of the privacy page linked from the apply consent box. Empty = no link.
  PRIVACY_URL: (process.env.NEXT_PUBLIC_PRIVACY_URL || "").trim(),
  CAREER_OPPORTUNITIES_PORTAL: true,
  CANDIDATE_EVALUATION_PORTAL: true,
};

/**
 * Full public address of a path of this site, for search engines and link previews;
 * empty when NEXT_PUBLIC_SITE_URL is not set to an http(s) address.
 */
export const publicUrl = (path: string): string => {
  const site = stripTrailingSlash((process.env.NEXT_PUBLIC_SITE_URL || "").trim());
  return /^https?:\/\/[^/]/i.test(site) ? `${site}${path}` : "";
};

/** Path of the page of an opening. */
export const jobPath = (name: string): string => `/job-details/${encodeURIComponent(name)}`;

/** Names of two fields in the portal's rows; /api/portal gives them plainer ones. */
export const FIELDS =
  process.env.PORTAL_PROXY === "1"
    ? { stage: "application_stage", description: "job_description" }
    : { stage: "custom_hrms_stage", description: "custom_job_description" };

/** A resume the portal shows only to its owner: opened with OpenOwnResume, not with a link. */
export const isPrivateFile = (path: string): boolean => /^\/private\/files\//.test(path);

/** Address of a stored public resume (`/files/<name>`); empty when it cannot be opened from here. */
export const fileUrl = (path: string): string => {
  if (process.env.PORTAL_PROXY !== "1") return `${CONSTANTS.API_BASE_URL}${path}`;
  const name = /^\/files\/([^/]+)$/.exec(path)?.[1];
  return name ? `/api/portal/file?name=${encodeURIComponent(name)}` : "";
};
