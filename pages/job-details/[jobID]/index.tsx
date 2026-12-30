import useJobDetail from "@/hooks/job-detail/job-detail-hook";
import JobDetailMaster from "../../../components/job-details/job-detail-master";
import ErrorNotice from "@/components/ErrorNotice";
import MessagePage from "@/components/MessagePage";
import { GENERIC_ERROR } from "@/services/api/portal-message";

const JobsDetails = () => {
  const {
    isLoading,
    data,
    error,
    refetch,
    appliedJobsQuery,
    savedJobsQuery,
    createJobApplicantFunction,
  }: any = useJobDetail();
  if (isLoading) {
    return (
      <div className="text-center pt-24 pb-25">
        <div className="spinner-border text-success" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }
  if (error || data?.refusal) {
    return (
      <MessagePage title="We could not show this job">
        {data?.refusal || <ErrorNotice message={error?.message || GENERIC_ERROR} onRetry={refetch} />}
      </MessagePage>
    );
  }
  return (
    <div>
      <JobDetailMaster
        isLoading={isLoading}
        data={data}
        error={error}
        appliedJobsQuery={appliedJobsQuery.data}
        savedJobsQuery={savedJobsQuery.data}
        createJobApplicantFunction={createJobApplicantFunction}
      />
    </div>
  );
};

export default JobsDetails;
