import type { IncomingMessage } from "http";
import { isIP } from "net";

// Talks to the portal for the browser, so that a visitor sees only this site.
// The address comes from PORTAL_URL of the server; it is never sent to a browser
// and never taken from a request.

export const SDK_PATH = "/api/method/job_portal.sdk.api";
export const MAX_BODY_BYTES = 12 * 1024 * 1024;
const TIMEOUT_MS = 60000;
const TOKEN = /^token [\w-]{1,200}:[\w-]{1,200}$/;
// Bookkeeping of the portal's records that no page uses.
const DROPPED = ["doctype", "owner", "modified_by", "docstatus", "idx", "parent", "parentfield", "parenttype"];
// Fields the pages read under a plainer name (FIELDS of app-config.ts). Other
// `custom_` fields, such as the resume score, are used by no page and are dropped.
const RENAMED: Record<string, string> = {
  custom_hrms_stage: "application_stage",
  custom_job_description: "job_description",
  custom_city: "city",
};
const PASSED_STATUS = [401, 403, 404, 413, 417, 429];

/** The origin of a plain http(s) address without a path, else null. */
export const plainOrigin = (address: string): string | null => {
  try {
    const url = new URL(address);
    const plain = !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash;
    return plain && /^https?:$/.test(url.protocol) ? url.origin : null;
  } catch {
    return null;
  }
};

/** The portal's address, or null when PORTAL_URL is not a plain http(s) address. */
export const portalOrigin = (): string | null => plainOrigin(process.env.PORTAL_URL || "");

/**
 * The visitor's network address, which the portal's limits are counted by. Each
 * proxy in front of this server adds one entry at the end of X-Forwarded-For;
 * PORTAL_PROXY_HOPS says how many there are (1 when not set, 0 for none).
 */
export const visitorAddress = (request: IncomingMessage): string => {
  const direct = request.socket?.remoteAddress || "";
  const hops = Number(process.env.PORTAL_PROXY_HOPS ?? 1);
  const header = request.headers["x-forwarded-for"];
  const listed = String(Array.isArray(header) ? header.join(",") : header || "").split(",");
  const found = hops > 0 ? (listed[listed.length - hops] || "").trim() : "";
  const address = isIP(found) ? found : direct;
  return address.replace(/^::ffff:/, "");
};

/** The headers of a call to the portal: nothing else of the visitor's request is passed on. */
const headersFor = (request: IncomingMessage): Record<string, string> => {
  const token = String(request.headers.authorization || "");
  const address = visitorAddress(request);
  return {
    Accept: "application/json",
    ...(TOKEN.test(token) ? { Authorization: token } : {}),
    ...(address ? { "X-Forwarded-For": address } : {}),
  };
};

const clean = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(clean);
  if (typeof value !== "object" || value === null) return value;
  const kept: Record<string, unknown> = {};
  Object.entries(value).forEach(([key, item]) => {
    const internal = key[0] === "_" || key.startsWith("custom_") || DROPPED.indexOf(key) !== -1;
    if (RENAMED[key]) kept[RENAMED[key]] = clean(item);
    else if (!internal) kept[key] = clean(item);
  });
  return kept;
};

export interface ProxyAnswer {
  status: number;
  body: { message?: unknown };
  /** The portal answered with an empty object. */
  empty?: boolean;
}

/** An answer without a text: the browser's code has its own for every status. */
export const refusedAnswer = (status: number): ProxyAnswer => ({
  status,
  body: { message: { msg: "error" } },
});

/** Sends one checked call and reads back only the portal's `message`. */
export const callPortal = async (
  origin: string,
  request: IncomingMessage,
  verb: string,
  route: Record<string, string>,
  fields: Record<string, string>,
  file: File | null,
  timeoutMs = TIMEOUT_MS
): Promise<ProxyAnswer> => {
  const query = new URLSearchParams(verb === "GET" ? { ...fields, ...route } : route);
  let body: BodyInit | undefined;
  if (file) {
    const form = new FormData();
    Object.entries(fields).forEach(([key, value]) => form.append(key, value));
    form.append("file", file, file.name);
    body = form;
  } else if (verb !== "GET") {
    body = new URLSearchParams(fields);
  }
  try {
    const answer = await fetch(`${origin}${SDK_PATH}?${query}`, {
      method: verb,
      headers: headersFor(request),
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (answer.status !== 200) {
      return refusedAnswer(PASSED_STATUS.indexOf(answer.status) !== -1 ? answer.status : 502);
    }
    const data = await answer.json();
    const message = clean(data?.message);
    if (message && typeof message === "object") delete (message as Record<string, unknown>).exec_time;
    return { status: 200, body: { message }, empty: JSON.stringify(data) === "{}" };
  } catch {
    // Not reached, too slow, or not JSON. The reason stays here: it names the portal.
    console.error("The portal did not answer a call.");
    return refusedAnswer(502);
  }
};

const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

/** Reads the resume of the signed-in candidate; null when there is none or the sign-in has ended. */
export const readOwnResume = async (
  origin: string,
  request: IncomingMessage
): Promise<{ type: string; bytes: Buffer } | null> => {
  const headers = headersFor(request);
  if (!headers.Authorization) return null;
  try {
    const answer = await fetch(`${origin}${SDK_PATH}?version=v2&entity=profile&method=get_resume`, {
      headers: { ...headers, Accept: "*/*" },
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // A refusal is JSON; a file is one of the kinds below.
    const type = (answer.headers.get("content-type") || "").split(";")[0].trim();
    if (answer.status !== 200 || Object.values(FILE_TYPES).indexOf(type) === -1) return null;
    return { type, bytes: Buffer.from(await answer.arrayBuffer()) };
  } catch {
    console.error("The portal did not answer a file request.");
    return null;
  }
};

/** Reads one public resume of the portal by its bare file name; null when there is none. */
export const readPublicFile = async (
  origin: string,
  request: IncomingMessage,
  name: string
): Promise<{ type: string; bytes: Buffer } | null> => {
  const found = /^[^/\\?#%\x00-\x1f]{1,200}\.(pdf|docx?)$/i.exec(name);
  if (!found) return null;
  try {
    const answer = await fetch(`${origin}/files/${encodeURIComponent(name)}`, {
      headers: { ...headersFor(request), Accept: "*/*" },
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (answer.status !== 200) return null;
    return { type: FILE_TYPES[found[1].toLowerCase()], bytes: Buffer.from(await answer.arrayBuffer()) };
  } catch {
    console.error("The portal did not answer a file request.");
    return null;
  }
};
