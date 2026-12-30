import type { IncomingMessage, ServerResponse } from "http";
import { allowedCall } from "@/server/portal-calls";
import { ProxyAnswer, SDK_PATH, callPortal, plainOrigin, portalOrigin } from "@/server/portal-proxy";
import { DetailedJob, ListedJob, detailedJob, listedJob, withoutAddress } from "@/server/job-fields";
import { readList } from "@/services/api/portal-message";
import { CONSTANTS } from "@/services/config/app-config";

// The published openings for the pages built on the server. Every function gives
// null when the portal does not answer as expected: the page is then sent without
// openings and the browser asks for them itself.

const TIMEOUT_MS = 5000;
/** How long an answer is used again, so that crawlers do not reach the portal each time. */
const KEPT_MS = 60000;
const MOST_KEPT = 200;
/** After a failure the portal is left alone for a moment, so that no visitor waits for it. */
const PAUSE_MS = 15000;
const JOB_GONE = "This job is not available any more.";

/** For pages with openings: how long a proxy in front of this site may keep them. */
const PAGE_CACHE = "public, s-maxage=300, stale-while-revalidate=300";
export const allowCaching = (response: ServerResponse) => response.setHeader("Cache-Control", PAGE_CACHE);

/** True when the visitor moves between pages of the open site; the browser then loads the openings. */
export const isMoveInSite = (request: IncomingMessage): boolean =>
  Boolean(request.headers["x-nextjs-data"]) || String(request.url).startsWith("/_next/data/");

/** PORTAL_URL; without it the address the browsers use, read on the server only. */
const portalAddress = (): string | null => {
  const direct = CONSTANTS.API_MANDATE_PARAMS === SDK_PATH ? plainOrigin(CONSTANTS.API_BASE_URL) : null;
  return portalOrigin() || direct;
};

const kept = new Map<string, { until: number; value: Promise<unknown> }>();
let pausedUntil = 0;

const ask = <T>(
  request: IncomingMessage,
  method: string,
  fields: Record<string, string>,
  read: (answer: ProxyAnswer, origin: string) => T | null
): Promise<T | null> => {
  const key = JSON.stringify([method, fields]);
  const known = kept.get(key);
  if (known && known.until > Date.now()) return known.value as Promise<T | null>;
  const origin = portalAddress();
  const call = allowedCall("GET", { version: CONSTANTS.VERSION, entity: "job_opening", method, ...fields });
  if (!origin || !call || pausedUntil > Date.now()) return Promise.resolve(null);

  const value = callPortal(origin, request, "GET", call.route, call.fields, null, TIMEOUT_MS)
    .then((answer) => {
      if (answer.status === 502) pausedUntil = Date.now() + PAUSE_MS;
      return answer.status === 200 ? read(answer, origin) : null;
    })
    .catch(() => null)
    .then((result) => {
      if (result === null) kept.delete(key);
      return result;
    });
  kept.delete(key);
  if (kept.size >= MOST_KEPT) kept.delete(kept.keys().next().value as string);
  kept.set(key, { until: Date.now() + KEPT_MS, value });
  return value;
};

/** Every open job, or null. */
export const openJobs = (request: IncomingMessage): Promise<ListedJob[] | null> =>
  ask(request, "job_opening_list", {}, (answer, origin) =>
    withoutAddress(readList(answer.body).map(listedJob), origin).filter((job) => job.name && job.designation)
  );

/**
 * One open job; "gone" only when the portal says that it does not exist or that it
 * is not open; null for any other answer.
 */
export const openJob = (request: IncomingMessage, name: string): Promise<DetailedJob | "gone" | null> =>
  ask<DetailedJob | "gone">(request, "job_opening_details", { name }, (answer, origin) => {
    // An older portal answers an unknown opening with an empty object.
    if (answer.empty) return "gone";
    const message = answer.body.message as { msg?: unknown; error?: unknown; data?: Record<string, unknown> } | undefined;
    if (message?.msg === "error" && message.error === JOB_GONE) return "gone";
    const row = message?.msg === "success" ? message.data : undefined;
    if (!row || typeof row !== "object" || typeof row.designation !== "string") return null;
    if (typeof row.status === "string" && row.status !== "Open") return "gone";
    return withoutAddress(detailedJob(row, name), origin);
  });
