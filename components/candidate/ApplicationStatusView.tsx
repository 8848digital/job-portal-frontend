import React from "react";
import { ApplicationStatus, StageKey } from "@/interfaces/candidate-interface";
import { dayText } from "@/components/candidate/candidate-dates";
import styles from "@/styles/candidate-pages.module.css";

const COLOURS: Record<StageKey, { background: string; color: string }> = {
  applied: { background: "#e8f0fe", color: "#1a4fb8" },
  under_review: { background: "#e8f0fe", color: "#1a4fb8" },
  assessment: { background: "#fff0cc", color: "#855d00" },
  interview: { background: "#fff0cc", color: "#855d00" },
  offer: { background: "#dcfce7", color: "#166534" },
  hired: { background: "#dcfce7", color: "#166534" },
  not_selected: { background: "#eceff1", color: "#455a64" },
};

/** The status chip of an application, the day it changed and the next step. */
const ApplicationStatusView = ({
  status,
  hideNextStep = false,
}: {
  status: ApplicationStatus;
  /** True while a card below says what to do now, or shows the booked interview. */
  hideNextStep?: boolean;
}) => {
  const since = dayText(status.changed_on);
  return (
    <div className="mb-3">
      <p className="font-size-3 text-gray mb-0">
        <span className="sr-only">Status: </span>
        <span className={styles.chip} style={COLOURS[status.stage_key]}>
          {status.label}
        </span>
        {since && <span className="ml-3">since {since}</span>}
      </p>
      {status.next_step && !hideNextStep && (
        <p className="font-size-3 text-black-2 mt-3 mb-0">
          <span className="font-weight-semibold">Next step:</span>{" "}
          {status.next_step}
        </p>
      )}
    </div>
  );
};

export default ApplicationStatusView;
