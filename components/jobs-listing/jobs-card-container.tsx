import JobsGridCard from "@/cards/jobs-grid-card";
import { APIDataTypes } from "@/interfaces/api-data-types";
import JobsListLoading from "./jobs-list-loading";

const JobsCardContainer = ({
  isLoading,
  data,
  error,
  createJobApplicantFunction,
  isApplied,
  isSaved,
}: any) => {
  if (isLoading) {
    return (
      <div className="row justify-content-center">
        <JobsListLoading />
      </div>
    );
  }
  return (
    <div className="row">
      <JobsGridCard
        jobsData={data}
        createJobApplicantFunction={createJobApplicantFunction}
        isApplied={isApplied}
        isSaved={isSaved}
      />
    </div>
  );
};

export default JobsCardContainer;
