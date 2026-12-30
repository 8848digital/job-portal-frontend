// The calls the site makes, and nothing else: what is not listed here is refused
// before the portal is asked. Runs on the server only.

interface PortalCall {
  verbs: string[];
  /** Fields passed on; any other field of the request is dropped. */
  fields: string[];
}

const get = (...fields: string[]): PortalCall => ({ verbs: ["GET"], fields });
const post = (...fields: string[]): PortalCall => ({ verbs: ["POST"], fields });

const PROFILE = ["name", "phone_number", "city", "resume"];
const REPLY = ["application", "offer"];

const CALLS: Record<string, PortalCall> = {
  "access_token.get_access_token": post("usr", "pwd"),
  "registration.customer_signup": post("email", "password", ...PROFILE),
  "registration.change_password": post("old_password", "new_password"),
  "registration.reset_password": post("email", "new_password", "token"),
  "registration.send_reset_link": post("email", "link", "token_ready"),
  "resume_upload.upload": post(),
  "profile.get_profile": get(),
  "profile.update_profile": { verbs: ["PUT"], fields: PROFILE },
  "job_category.get_job_category": get(),
  "filters.get_filters": get(),
  "job_opening.job_opening_list": get("job_category"),
  "job_opening.job_opening_details": get("name"),
  "job_applicant.get_applied_jobs": get(),
  "job_applicant.get_saved_jobs": get(),
  "job_applicant.apply_job": {
    verbs: ["POST", "PUT"],
    fields: ["designation", "name", "status", "resume", "consent", "ref", "utm_source", "utm_medium", "utm_campaign"],
  },
  "candidate.my_applications": get(),
  "candidate.choose_interview_slot": post(...REPLY, "slot"),
  "candidate.no_slot_suits": post(...REPLY, "note"),
  "candidate.respond_to_offer": post(...REPLY, "answer", "reason"),
  "candidate.upload_joining_document": post(...REPLY, "document"),
};

/** The calls that carry one file, in the field `file`. */
const WITH_FILE = ["resume_upload.upload", "candidate.upload_joining_document"];

export interface PortalRequest {
  route: Record<string, string>;
  fields: Record<string, string>;
  withFile: boolean;
}

/** Checks the values of a request; null for a call the site does not make. */
export const allowedCall = (verb: string, values: Record<string, string>): PortalRequest | null => {
  const { version, entity, method } = values;
  const name = `${entity}.${method}`;
  const call = Object.prototype.hasOwnProperty.call(CALLS, name) ? CALLS[name] : undefined;
  if (!call || (version !== "v1" && version !== "v2") || call.verbs.indexOf(verb) === -1) return null;
  const fields: Record<string, string> = {};
  call.fields.forEach((field) => {
    if (typeof values[field] === "string") fields[field] = values[field];
  });
  return { route: { version, method, entity }, fields, withFile: WITH_FILE.indexOf(name) !== -1 };
};
