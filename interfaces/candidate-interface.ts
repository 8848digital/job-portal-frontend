// Shapes of the portal's candidate calls (entity `candidate`, version v2).
// The calls themselves are in services/api/candidate/candidate-api.ts.

export type StageKey =
  | "applied"
  | "assessment"
  | "interview"
  | "offer"
  | "hired"
  | "not_selected"
  | "under_review";

export interface ApplicationStatus {
  stage_key: StageKey;
  /** Text of the status chip. */
  label: string;
  /** One sentence about what happens next; may be empty. */
  next_step: string;
  /** YYYY-MM-DD, or null before the HR system has sent a status. */
  changed_on: string | null;
}

export type ReplyKind =
  | "slot_choice"
  | "slot_other_time"
  | "offer_accept"
  | "offer_decline";

export type ReplyState = "waiting" | "done" | "refused";

/** The candidate's last answer to an interview or an offer, and what came of it. */
export interface CandidateReply {
  kind: ReplyKind;
  /** The slot id for `slot_choice`, else empty. */
  value: string;
  state: ReplyState;
  /** Text from the HR system, to show as it is. */
  message: string;
}

/** Wall-clock times (`YYYY-MM-DD HH:MM:SS`) in the interview's `time_zone`. */
export interface TimeRange {
  start: string;
  end: string;
}

export interface InterviewSlot extends TimeRange {
  id: string;
}

export type InterviewState = "open" | "booked" | "closed";

export interface InterviewOffer {
  offer: string;
  state: InterviewState;
  round: string;
  /** IANA name, for example Asia/Kolkata. */
  time_zone: string;
  expires_on: string | null;
  slots: InterviewSlot[];
  booked: TimeRange | null;
  reply: CandidateReply | null;
}

export type JoiningDocumentState = "missing" | "waiting" | "done" | "refused";

export interface JoiningDocument {
  document: string;
  state: JoiningDocumentState;
  message: string;
}

export type OfferState = "open" | "accepted" | "declined" | "closed";

export interface OfferNotice {
  offer: string;
  state: OfferState;
  position: string;
  /** YYYY-MM-DD or null. */
  valid_till: string | null;
  message: string;
  /** Filled only once the offer is accepted. */
  documents: JoiningDocument[];
  reply: CandidateReply | null;
}

export interface CandidateApplication {
  /** The id to send back in the calls about this application. */
  application: string;
  /** The opening's id (the `[jobID]` of /job-details). */
  job_title: string;
  /** The opening's title; empty from an older portal. */
  opening_title: string;
  designation: string;
  applied_on: string;
  status: ApplicationStatus;
  interviews: InterviewOffer[];
  offer: OfferNotice | null;
}

/** Answer of choose_interview_slot, no_slot_suits and respond_to_offer. */
export interface ReplyReceipt {
  state: string;
  message: string;
}

/** Answer of upload_joining_document. */
export interface DocumentReceipt {
  document: string;
  state: string;
  message: string;
}

export type OfferAnswer = "accept" | "decline";

/**
 * Result of every candidate call. `unavailable` is true when the portal does
 * not have the call at all (an older portal): the page then shows nothing new.
 */
export type CandidateResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; unavailable: boolean };
