import React, { useEffect, useId, useState } from "react";
import { Spinner } from "react-bootstrap";
import { useSelector } from "react-redux";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import {
  NOTE_MAX_LENGTH,
  chooseInterviewSlot,
  sendNoSlotSuits,
} from "@/services/api/candidate/candidate-api";
import { InterviewOffer, InterviewSlot } from "@/interfaces/candidate-interface";
import { dateTimeText, slotText } from "@/components/candidate/candidate-dates";
import useRefusal from "@/hooks/candidate/use-refusal";
import useSingleAction from "@/hooks/candidate/use-single-action";
import styles from "@/styles/candidate-pages.module.css";

interface InterviewCardProps {
  /** The application id the portal gave. */
  application: string;
  interview: InterviewOffer;
  /** Reads the applications again. */
  onChanged: () => Promise<void>;
}

const SENT = "Your answer is sent. We will confirm it here shortly.";
const OTHER_TIME = "other-time";

/** One line for a time: the day, the hours and how long it takes. */
const SlotLine = ({ slot, zone }: { slot: { start: string; end: string }; zone: string }) => {
  const texts = slotText(slot, zone);
  if (!texts) return <span className="font-size-4 text-black-2">{slot.start}</span>;
  return (
    <div>
      <div className="font-size-4 font-weight-semibold text-black-2">{texts.day}</div>
      <div className="font-size-3 text-gray">
        {texts.time}
        {texts.duration && ` · ${texts.duration}`}
      </div>
    </div>
  );
};

/**
 * The interview times offered for an application. Open: the times with one
 * "Choose this time" each and "None of these suit me". Booked: the booked time.
 * A refused choice shows the portal's message above the times it now offers.
 */
const InterviewCard = ({ application, interview, onChanged }: InterviewCardProps) => {
  const token: string = useSelector(get_access_token)?.token || "";
  const headingId = useId();
  const noteId = useId();
  const { busy, run } = useSingleAction();
  const [error, setError] = useRefusal(interview.reply?.state);
  // The portal's receipt, shown until the list read after it carries the reply.
  const [sent, setSent] = useState("");
  const [otherOpen, setOtherOpen] = useState(false);
  const [note, setNote] = useState("");

  const reply = interview.reply;
  const replyKey = reply ? [reply.kind, reply.value, reply.state, reply.message].join("|") : "";
  useEffect(() => {
    setSent("");
  }, [replyKey, interview.state]);

  const choose = (slot: InterviewSlot) =>
    run(slot.id, async () => {
      setError("");
      const result = await chooseInterviewSlot(token, application, interview.offer, slot.id);
      if (result.ok) setSent(result.data.message || SENT);
      else setError(result.error);
      // Also after a refusal: the times may have changed.
      await onChanged();
    });

  const askOtherTime = () =>
    run(OTHER_TIME, async () => {
      setError("");
      const result = await sendNoSlotSuits(token, application, interview.offer, note.trim());
      if (result.ok) {
        setSent(result.data.message || SENT);
        setOtherOpen(false);
        setNote("");
      } else {
        setError(result.error);
      }
      await onChanged();
    });

  const round = interview.round ? <p className="font-size-3 text-gray mb-3">{interview.round}</p> : null;

  const refusal = error ? (
    <div className="alert alert-danger font-size-3 py-3" role="alert">
      {error}
    </div>
  ) : null;

  if (interview.state === "booked") {
    return (
      <section className={styles.card} aria-labelledby={headingId}>
        <h4 id={headingId} className="font-size-5 text-black-2 mb-2">
          Your interview is booked
        </h4>
        {refusal}
        {round}
        {interview.booked && (
          <div className={styles.row}>
            <SlotLine slot={interview.booked} zone={interview.time_zone} />
          </div>
        )}
        {reply?.message && <p className="font-size-3 text-black-2 mb-0">{reply.message}</p>}
      </section>
    );
  }

  if (interview.state === "closed") {
    // Listed only for the message of the last answer.
    if (!reply?.message && !error) return null;
    return (
      <section className={styles.card} aria-labelledby={headingId}>
        <h4 id={headingId} className="font-size-5 text-black-2 mb-2">
          Your interview
        </h4>
        {round}
        {refusal}
        {reply?.message && (
          <p className="font-size-3 text-black-2 mb-0" role="status">
            {reply.message}
          </p>
        )}
      </section>
    );
  }

  // No buttons while an answer waits, nor once a chosen time is confirmed and
  // the booking itself is on its way.
  const waiting =
    sent !== "" ||
    reply?.state === "waiting" ||
    (reply?.state === "done" && reply.kind === "slot_choice");
  const chosen =
    reply?.kind === "slot_choice"
      ? interview.slots.find((slot) => slot.id === reply.value)
      : undefined;
  const deadline = dateTimeText(interview.expires_on, interview.time_zone);
  const isBusy = busy !== "";

  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <h4 id={headingId} className="font-size-5 text-black-2 mb-2">
        Choose your interview time
      </h4>
      {round}
      {refusal}

      {waiting ? (
        <div role="status">
          {sent === "" && chosen && (
            <div className={styles.row}>
              <SlotLine slot={chosen} zone={interview.time_zone} />
            </div>
          )}
          <p className="font-size-3 text-black-2 mb-0">{sent || reply?.message || SENT}</p>
        </div>
      ) : (
        <>
          {reply?.message && (
            <div
              className={`alert ${reply.state === "refused" ? "alert-warning" : "alert-info"} font-size-3 py-3`}
              role={reply.state === "refused" ? "alert" : "status"}
            >
              {reply.message}
            </div>
          )}
          {deadline && (
            <p className="font-size-3 text-gray mb-3">Please choose by {deadline}.</p>
          )}

          {interview.slots.length === 0 ? (
            <p className="font-size-3 text-black-2">No times are open right now.</p>
          ) : (
            <ul className="list-unstyled mb-3">
              {interview.slots.map((slot) => {
                const texts = slotText(slot, interview.time_zone);
                return (
                  <li className={styles.row} key={slot.id}>
                    <SlotLine slot={slot} zone={interview.time_zone} />
                    <button
                      type="button"
                      className="btn btn-green btn-sm"
                      onClick={() => choose(slot)}
                      disabled={isBusy}
                      aria-label={
                        texts ? `Choose this time: ${texts.day}, ${texts.time}` : undefined
                      }
                    >
                      {busy === slot.id ? (
                        <>
                          <Spinner animation="border" size="sm" className="mr-2" />
                          Sending…
                        </>
                      ) : (
                        "Choose this time"
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {otherOpen ? (
            <div>
              <label htmlFor={noteId} className="font-size-3 text-black-2 font-weight-semibold">
                Which times would suit you? (optional)
              </label>
              <textarea
                id={noteId}
                className={`form-control mb-3 ${styles.note}`}
                value={note}
                maxLength={NOTE_MAX_LENGTH}
                onChange={(event) => setNote(event.target.value)}
                disabled={isBusy}
              />
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-green btn-sm"
                  onClick={askOtherTime}
                  disabled={isBusy}
                >
                  {busy === OTHER_TIME ? (
                    <>
                      <Spinner animation="border" size="sm" className="mr-2" />
                      Sending…
                    </>
                  ) : (
                    "Ask for another time"
                  )}
                </button>
                <button
                  type="button"
                  className={`btn btn-link ${styles.linkButton}`}
                  onClick={() => setOtherOpen(false)}
                  disabled={isBusy}
                >
                  Back
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className={`btn btn-link ${styles.linkButton}`}
              onClick={() => setOtherOpen(true)}
              disabled={isBusy}
            >
              None of these suit me
            </button>
          )}
        </>
      )}
    </section>
  );
};

export default InterviewCard;
