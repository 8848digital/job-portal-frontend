import React from "react";
import { CandidateApplication } from "@/interfaces/candidate-interface";
import ApplicationStatusView from "@/components/candidate/ApplicationStatusView";

interface ApplicationProgressProps {
  application: CandidateApplication;
  /** Reads the applications again after the candidate did something. */
  onChanged: () => Promise<void>;
}

/** Everything the portal tells the candidate about one application. */
const ApplicationProgress = ({ application }: ApplicationProgressProps) => {
  return (
    <div>
      <ApplicationStatusView status={application.status} />
    </div>
  );
};

export default ApplicationProgress;
