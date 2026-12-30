import React from "react";
import { CandidateApplication } from "@/interfaces/candidate-interface";
import ApplicationStatusView from "@/components/candidate/ApplicationStatusView";
import InterviewCard from "@/components/candidate/InterviewCard";
import OfferCard from "@/components/candidate/OfferCard";

interface ApplicationProgressProps {
  application: CandidateApplication;
  /** Reads the applications again after the candidate did something. */
  onChanged: () => Promise<void>;
}

/** Everything the portal tells the candidate about one application. */
const ApplicationProgress = ({ application, onChanged }: ApplicationProgressProps) => {
  // An open or booked interview, or an open offer, is the next step itself.
  const cardSaysIt =
    application.interviews.some((interview) => interview.state !== "closed") ||
    application.offer?.state === "open";
  return (
    <div>
      <ApplicationStatusView status={application.status} hideNextStep={cardSaysIt} />
      {application.interviews.map((interview) => (
        <InterviewCard
          key={interview.offer}
          application={application.application}
          interview={interview}
          onChanged={onChanged}
        />
      ))}
      {application.offer && (
        <OfferCard
          application={application.application}
          offer={application.offer}
          onChanged={onChanged}
        />
      )}
    </div>
  );
};

export default ApplicationProgress;
