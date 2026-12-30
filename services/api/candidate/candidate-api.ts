import axios from "axios";
import { CONSTANTS } from "@/services/config/app-config";
import { GENERIC_ERROR, failureText, portalMessage } from "@/services/api/portal-message";
import {
  ApplicationStatus,
  CandidateApplication,
  CandidateReply,
  CandidateResult,
  DocumentReceipt,
  InterviewOffer,
  InterviewSlot,
  JoiningDocument,
  OfferAnswer,
  OfferNotice,
  ReplyReceipt,
  TimeRange,
} from "@/interfaces/candidate-interface";

// Every call of the candidate pages (application status, interview time, offer,
// joining documents) is in this file. The calls exist only in v2 of the portal's
// API, entity `candidate`; all of them need the signed-in candidate's token.
// Nothing here throws: each call answers a CandidateResult.

const VERSION = "v2";
const ENTITY = "candidate";

/** Upload rules of `upload_joining_document`; the portal checks them again. */
export const JOINING_DOCUMENT_EXTENSIONS = ["pdf", "png", "jpg", "jpeg"];
export const JOINING_DOCUMENT_MAX_MB = 5;
/** Longest note or reason the portal keeps. */
export const NOTE_MAX_LENGTH = 500;

// What a portal without these calls answers (HTTP 200).
const MISSING_TEXTS = ["Entity Not Found!", "Method Not Found!", "Version Not Found!"];
// HTTP codes of a portal, or a server in front of it, that lacks the method.
const MISSING_CODES = [404, 417];

type Fields = Record<string, string>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text = (value: unknown): string =>
  typeof value === "string" ? value : typeof value === "number" ? String(value) : "";

const textOrNull = (value: unknown): string | null => text(value) || null;

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T => {
  const found = allowed.find((item) => item === value);
  return found === undefined ? fallback : found;
};

const STAGES = [
  "applied",
  "assessment",
  "interview",
  "offer",
  "hired",
  "not_selected",
  "under_review",
] as const;
const REPLY_KINDS = ["slot_choice", "slot_other_time", "offer_accept", "offer_decline"] as const;
const REPLY_STATES = ["waiting", "done", "refused"] as const;
const INTERVIEW_STATES = ["closed", "open", "booked"] as const;
const OFFER_STATES = ["closed", "open", "accepted", "declined"] as const;
const DOCUMENT_STATES = ["missing", "waiting", "done", "refused"] as const;

/** Reads a status object; null when there is no label to show. */
export const readStatus = (value: unknown): ApplicationStatus | null => {
  if (!isRecord(value)) return null;
  const label = text(value.label).trim();
  if (!label) return null;
  return {
    stage_key: oneOf(value.stage_key, STAGES, "under_review"),
    label,
    next_step: text(value.next_step).trim(),
    changed_on: textOrNull(value.changed_on),
  };
};

const readReply = (value: unknown): CandidateReply | null => {
  if (!isRecord(value)) return null;
  const kind = REPLY_KINDS.find((item) => item === value.kind);
  const state = REPLY_STATES.find((item) => item === value.state);
  if (!kind || !state) return null;
  return { kind, state, value: text(value.value), message: text(value.message).trim() };
};

const readRange = (value: unknown): TimeRange | null => {
  if (!isRecord(value)) return null;
  const start = text(value.start);
  const end = text(value.end);
  return start ? { start, end } : null;
};

const readSlots = (value: unknown): InterviewSlot[] => {
  const slots: InterviewSlot[] = [];
  list(value).forEach((item) => {
    const range = readRange(item);
    const id = isRecord(item) ? text(item.id) : "";
    if (range && id) slots.push({ id, ...range });
  });
  return slots;
};

const readInterviews = (value: unknown): InterviewOffer[] => {
  const interviews: InterviewOffer[] = [];
  list(value).forEach((item) => {
    if (!isRecord(item)) return;
    const offer = text(item.offer);
    if (!offer) return;
    interviews.push({
      offer,
      state: oneOf(item.state, INTERVIEW_STATES, "closed"),
      round: text(item.round).trim(),
      time_zone: text(item.time_zone).trim(),
      expires_on: textOrNull(item.expires_on),
      slots: readSlots(item.slots),
      booked: readRange(item.booked),
      reply: readReply(item.reply),
    });
  });
  return interviews;
};

const readDocuments = (value: unknown): JoiningDocument[] => {
  const documents: JoiningDocument[] = [];
  list(value).forEach((item) => {
    if (!isRecord(item)) return;
    const document = text(item.document);
    if (!document) return;
    documents.push({
      document,
      state: oneOf(item.state, DOCUMENT_STATES, "missing"),
      message: text(item.message).trim(),
    });
  });
  return documents;
};

const readOffer = (value: unknown): OfferNotice | null => {
  if (!isRecord(value)) return null;
  const offer = text(value.offer);
  if (!offer) return null;
  return {
    offer,
    state: oneOf(value.state, OFFER_STATES, "closed"),
    position: text(value.position).trim(),
    valid_till: textOrNull(value.valid_till),
    message: text(value.message).trim(),
    documents: readDocuments(value.documents),
    reply: readReply(value.reply),
  };
};

const readApplications = (value: unknown): CandidateApplication[] | null => {
  if (!Array.isArray(value)) return null;
  const applications: CandidateApplication[] = [];
  value.forEach((item) => {
    if (!isRecord(item)) return;
    const application = text(item.application);
    if (!application) return;
    // The portal's own answer for an application the HR system has not reported on yet.
    const status: ApplicationStatus = readStatus(item.status) || {
      stage_key: "applied",
      label: "Application received",
      next_step: "",
      changed_on: null,
    };
    applications.push({
      application,
      job_title: text(item.job_title),
      opening_title: text(item.opening_title),
      designation: text(item.designation),
      applied_on: text(item.applied_on),
      status,
      interviews: readInterviews(item.interviews),
      offer: readOffer(item.offer),
    });
  });
  return applications;
};

const readReceipt = (value: unknown): ReplyReceipt | null =>
  isRecord(value) ? { state: text(value.state), message: text(value.message).trim() } : null;

const readDocumentReceipt = (value: unknown): DocumentReceipt | null =>
  isRecord(value)
    ? {
        document: text(value.document),
        state: text(value.state),
        message: text(value.message).trim(),
      }
    : null;

const failure = (error: string, unavailable: boolean): { ok: false; error: string; unavailable: boolean } => ({
  ok: false,
  error,
  unavailable,
});

/**
 * One call of the portal's SDK address. `version`, `method` and `entity` go in
 * the query; the values of a POST go in the body (a form, or multipart with a
 * file), which the portal reads from the same place as the query.
 */
const call = async <T>(
  method: string,
  token: string,
  read: (data: unknown) => T | null,
  body?: Fields,
  file?: File
): Promise<CandidateResult<T>> => {
  if (!token) return failure("Please log in.", false);
  const url = `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}?version=${VERSION}&method=${method}&entity=${ENTITY}`;
  const headers = { Accept: "application/json", Authorization: token };
  try {
    let answer: unknown;
    if (!body) {
      answer = (await axios.get<unknown>(url, { headers, timeout: 10000 })).data;
    } else if (file) {
      const form = new FormData();
      Object.keys(body).forEach((key) => form.append(key, body[key]));
      form.append("file", file);
      answer = (await axios.post<unknown>(url, form, { headers, timeout: 60000 })).data;
    } else {
      answer = (
        await axios.post<unknown>(url, new URLSearchParams(body), { headers, timeout: 15000 })
      ).data;
    }
    const message = isRecord(answer) ? answer.message : undefined;
    if (!isRecord(message)) return failure(GENERIC_ERROR, false);
    if (message.msg !== "success") {
      const error = text(message.error);
      return failure(portalMessage(error), MISSING_TEXTS.indexOf(error) !== -1);
    }
    const data = read(message.data);
    return data === null ? failure(GENERIC_ERROR, false) : { ok: true, data };
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (status !== undefined && MISSING_CODES.indexOf(status) !== -1) {
      return failure(GENERIC_ERROR, true);
    }
    return failure(failureText(error), false);
  }
};

/** `my_applications` (GET): the candidate's applications with status, interviews and offer. */
export const getMyApplications = (token: string): Promise<CandidateResult<CandidateApplication[]>> =>
  call("my_applications", token, readApplications);

/** `choose_interview_slot` (POST): `application`, `offer`, `slot`. */
export const chooseInterviewSlot = (
  token: string,
  application: string,
  offer: string,
  slot: string
): Promise<CandidateResult<ReplyReceipt>> =>
  call("choose_interview_slot", token, readReceipt, { application, offer, slot });

/** `no_slot_suits` (POST): `application`, `offer`, and `note` when the candidate wrote one. */
export const sendNoSlotSuits = (
  token: string,
  application: string,
  offer: string,
  note: string
): Promise<CandidateResult<ReplyReceipt>> =>
  call("no_slot_suits", token, readReceipt, {
    application,
    offer,
    ...(note ? { note } : {}),
  });

/** `respond_to_offer` (POST): `application`, `offer`, `answer`, and `reason` for a decline. */
export const respondToOffer = (
  token: string,
  application: string,
  offer: string,
  answer: OfferAnswer,
  reason: string
): Promise<CandidateResult<ReplyReceipt>> =>
  call("respond_to_offer", token, readReceipt, {
    application,
    offer,
    answer,
    ...(answer === "decline" && reason ? { reason } : {}),
  });

/** `upload_joining_document` (POST, multipart): `application`, `offer`, `document`, field `file`. */
export const uploadJoiningDocument = (
  token: string,
  application: string,
  offer: string,
  document: string,
  file: File
): Promise<CandidateResult<DocumentReceipt>> =>
  call("upload_joining_document", token, readDocumentReceipt, { application, offer, document }, file);
