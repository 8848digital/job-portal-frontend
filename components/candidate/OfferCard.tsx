import React, { useEffect, useId, useState } from "react";
import { Spinner } from "react-bootstrap";
import { useSelector } from "react-redux";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import {
  JOINING_DOCUMENT_MAX_MB,
  NOTE_MAX_LENGTH,
  respondToOffer,
} from "@/services/api/candidate/candidate-api";
import { OfferAnswer, OfferNotice, ReplyKind } from "@/interfaces/candidate-interface";
import { dayText } from "@/components/candidate/candidate-dates";
import JoiningDocumentRow from "@/components/candidate/JoiningDocumentRow";
import useRefusal from "@/hooks/candidate/use-refusal";
import useSingleAction from "@/hooks/candidate/use-single-action";
import styles from "@/styles/candidate-pages.module.css";

interface OfferCardProps {
  /** The application id the portal gave. */
  application: string;
  offer: OfferNotice;
  /** Reads the applications again. */
  onChanged: () => Promise<void>;
}

const SENT = "Your answer is sent. We will confirm it here shortly.";
/** Which answer is on its way, for a tab that did not send it itself. */
const WAITING: Partial<Record<ReplyKind, string>> = {
  offer_accept: "You accepted this offer. We will confirm it here shortly.",
  offer_decline: "You declined this offer. We will confirm it here shortly.",
};

const HEADINGS: Record<OfferNotice["state"], string> = {
  open: "You have an offer",
  accepted: "You accepted the offer",
  declined: "You declined the offer",
  closed: "This offer is closed",
};

/**
 * The offer notice of an application. Open: the portal's text with "Accept"
 * and "Decline" (decline asks an optional reason). Accepted: the joining
 * documents, one upload each. Declined or closed: text only. No amount and no
 * offer letter is ever sent to this page.
 */
const OfferCard = ({ application, offer, onChanged }: OfferCardProps) => {
  const token: string = useSelector(get_access_token)?.token || "";
  const headingId = useId();
  const reasonId = useId();
  const { busy, run } = useSingleAction();
  const [error, setError] = useRefusal(offer.reply?.state);
  // The portal's receipt, shown until the list read after it carries the reply.
  const [sent, setSent] = useState("");
  const [declineOpen, setDeclineOpen] = useState(false);
  const [reason, setReason] = useState("");

  const reply = offer.reply;
  const replyKey = reply ? [reply.kind, reply.state, reply.message].join("|") : "";
  useEffect(() => {
    setSent("");
  }, [replyKey, offer.state]);

  const answer = (choice: OfferAnswer) =>
    run(choice, async () => {
      setError("");
      const result = await respondToOffer(token, application, offer.offer, choice, reason.trim());
      if (result.ok) {
        setSent(result.data.message || SENT);
        setDeclineOpen(false);
        setReason("");
      } else {
        setError(result.error);
      }
      // Also after a refusal: the offer may have changed.
      await onChanged();
    });

  const validTill = dayText(offer.valid_till);
  const isBusy = busy !== "";
  // No buttons while an answer waits, nor once it is confirmed and the new
  // state of the offer is on its way.
  const answered = sent !== "" || reply?.state === "waiting" || reply?.state === "done";

  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <h4 id={headingId} className="font-size-5 text-black-2 mb-2">
        {HEADINGS[offer.state]}
      </h4>
      {offer.position && (
        <p className="font-size-4 font-weight-semibold text-black-2 mb-2">{offer.position}</p>
      )}
      {offer.message && <p className="font-size-3 text-black-2 mb-3">{offer.message}</p>}

      {error && (
        <div className="alert alert-danger font-size-3 py-3" role="alert">
          {error}
        </div>
      )}

      {offer.state === "open" && answered && (
        <p className="font-size-3 text-black-2 mb-0" role="status">
          {sent || reply?.message || (reply && WAITING[reply.kind]) || SENT}
        </p>
      )}

      {offer.state === "open" && !answered && (
        <>
          {validTill && (
            <p className="font-size-3 text-gray mb-3">Please answer by {validTill}.</p>
          )}
          {reply?.message && (
            <div className="alert alert-warning font-size-3 py-3" role="alert">
              {reply.message}
            </div>
          )}
          {declineOpen ? (
            <div>
              <label htmlFor={reasonId} className="font-size-3 text-black-2 font-weight-semibold">
                Why are you declining? (optional)
              </label>
              <textarea
                id={reasonId}
                className={`form-control mb-3 ${styles.note}`}
                value={reason}
                maxLength={NOTE_MAX_LENGTH}
                onChange={(event) => setReason(event.target.value)}
                disabled={isBusy}
              />
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => answer("decline")}
                  disabled={isBusy}
                >
                  {busy === "decline" ? (
                    <>
                      <Spinner animation="border" size="sm" className="mr-2" />
                      Sending…
                    </>
                  ) : (
                    "Decline the offer"
                  )}
                </button>
                <button
                  type="button"
                  className={`btn btn-link ${styles.linkButton}`}
                  onClick={() => setDeclineOpen(false)}
                  disabled={isBusy}
                >
                  Back
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.actions}>
              <button
                type="button"
                className="btn btn-green btn-sm"
                onClick={() => answer("accept")}
                disabled={isBusy}
              >
                {busy === "accept" ? (
                  <>
                    <Spinner animation="border" size="sm" className="mr-2" />
                    Sending…
                  </>
                ) : (
                  "Accept"
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline-mercury text-black-2 btn-sm"
                onClick={() => setDeclineOpen(true)}
                disabled={isBusy}
              >
                Decline
              </button>
            </div>
          )}
        </>
      )}

      {offer.state !== "open" && reply?.message && (
        <p className="font-size-3 text-black-2 mb-3" role="status">
          {reply.message}
        </p>
      )}

      {offer.state === "accepted" && offer.documents.length > 0 && (
        <div>
          <h5 className="font-size-4 text-black-2 mb-1">Documents we need from you</h5>
          <p className="font-size-3 text-gray mb-3">
            PDF, PNG or JPG, up to {JOINING_DOCUMENT_MAX_MB} MB each.
          </p>
          <ul className="list-unstyled mb-0">
            {offer.documents.map((document) => (
              <JoiningDocumentRow
                key={document.document}
                application={application}
                offer={offer.offer}
                document={document}
                onChanged={onChanged}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default OfferCard;
