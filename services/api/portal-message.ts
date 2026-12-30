import axios from "axios";

// The only place that decides what a visitor may read of a failed call. A text
// is shown when the portal sent it as its own message ({msg: "error", error})
// and nothing in it looks internal; an older portal also passes messages of its
// framework on. Everything else becomes one of the sentences below.

export const GENERIC_ERROR = "Something went wrong. Please try again.";
export const NETWORK_ERROR =
  "We could not reach the server. Please check your internet connection and try again.";
export const TIMEOUT_ERROR = "This is taking too long. Please try again.";
export const LOGIN_AGAIN = "Your sign-in has ended. Please log in again.";

const BY_STATUS: Record<number, string> = {
  401: LOGIN_AGAIN,
  403: "You are not allowed to do this. Please log in again and retry.",
  404: "This is not available right now. Please try again later.",
  413: "The file is too large.",
  429: "Too many attempts. Please try again later.",
};

/** Shown at sign-up; the page adds the link to set a new password. */
export const ACCOUNT_EXISTS = "You already have an account with this email address.";

// Texts of the portal that read better in other words.
const REWORDED: Record<string, string> = {
  "User With this email Does Not Exists": "We could not find an account with this email address.",
  "User Already Exists": ACCOUNT_EXISTS,
  "User does not exist.": LOGIN_AGAIN,
  "User does not exists.": LOGIN_AGAIN,
  "Incorrect Old Password!": "The old password is not correct.",
  "Incorrect User or Password": "Incorrect email or password.",
  "You Have already apply for the same Job": "You have already applied for this job.",
  "You have already applied for the same job": "You have already applied for this job.",
  "You Have already saved the same Job": "You have already saved this job.",
  "You have already saved the same job": "You have already saved this job.",
  "The file content does not match its extension.": "This file cannot be read. Please upload another one.",
  "Entity Not Found!": BY_STATUS[404],
  "Method Not Found!": BY_STATUS[404],
  "Version Not Found!": BY_STATUS[404],
};

// Code, addresses, field names, record names and the framework's own phrases.
const INTERNAL = [
  /[<>{}[\]`\\]/,
  /:\/\/|\/(api|app|assets|files|private|home)\//i,
  /\w_\w|\w\.\w+\.\w/,
  /\b(traceback|exception|sql|errno|python|undefined|null)\b/i,
  /\w(Error|Exception)\b|\b(SELECT|INSERT|UPDATE|DELETE)\b/,
  /^could not find |not found$|^duplicate |^value missing|^failed to |permission for /i,
];
const MAX_LENGTH = 300;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The text to show for the `error` of a portal answer. */
export const portalMessage = (value: unknown, fallback = GENERIC_ERROR): string => {
  const text = typeof value === "string" ? value.trim() : "";
  if (Object.prototype.hasOwnProperty.call(REWORDED, text)) return REWORDED[text];
  if (!text || text.length > MAX_LENGTH || INTERNAL.some((rule) => rule.test(text))) return fallback;
  return text;
};

/** The text to show for a call that threw: no answer, a timeout or an HTTP error. */
export const failureText = (error: unknown): string => {
  if (!axios.isAxiosError(error)) return GENERIC_ERROR;
  if (error.response) return BY_STATUS[error.response.status] || GENERIC_ERROR;
  return error.code === "ECONNABORTED" || error.code === "ETIMEDOUT" ? TIMEOUT_ERROR : NETWORK_ERROR;
};

export interface PortalAnswer {
  msg: "success" | "error";
  /** Safe to show; empty on success. */
  error: string;
  data?: any;
  file_url?: string;
}

/** The answer of a call that threw. */
export const failedAnswer = (error: unknown): PortalAnswer => ({
  msg: "error",
  error: failureText(error),
});

/** Reads the body of an HTTP 200 answer; anything but the portal's own shape is an error. */
export const readAnswer = (body: unknown): PortalAnswer => {
  const message = isRecord(body) ? body.message : undefined;
  if (isRecord(message) && message.msg === "success") {
    const url = message.file_url;
    return {
      msg: "success",
      error: "",
      data: message.data,
      ...(typeof url === "string" ? { file_url: url } : {}),
    };
  }
  return { msg: "error", error: portalMessage(isRecord(message) ? message.error : undefined) };
};

// How the portal says that a list is empty.
const EMPTY_LISTS = [
  "No applied jobs found",
  "No saved jobs found",
  "No job openings found for the user",
  "No Job Openings found",
];

/** The rows of a list call. Throws an Error with a text to show when there is no list. */
export const readList = (body: unknown): any[] => {
  const answer = readAnswer(body);
  if (answer.msg === "success" && Array.isArray(answer.data)) return answer.data;
  if (EMPTY_LISTS.indexOf(answer.error) !== -1) return [];
  throw new Error(answer.error || GENERIC_ERROR);
};
