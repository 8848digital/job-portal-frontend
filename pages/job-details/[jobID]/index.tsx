import useJobDetail from "@/hooks/job-detail/job-detail-hook";
import JobDetailMaster from "../../../components/job-details/job-detail-master";
import ErrorNotice from "@/components/ErrorNotice";
import MessagePage from "@/components/MessagePage";
import PageMeta from "@/components/PageMeta";
import JobPosting, { jobMetaDescription } from "@/components/job-details/job-posting";
import { nameLine, openingNames } from "@/components/job-details/job-names";
import { GENERIC_ERROR } from "@/services/api/portal-message";
import { openingName } from "@/services/api/job-detail/job-detail-api";
import { jobPath } from "@/services/config/app-config";
import type { DetailedJob } from "@/server/job-fields";
import { allowCaching, isMoveInSite, openJob } from "@/server/portal-jobs";
import type { GetServerSideProps } from "next";

interface JobsDetailsProps {
  /** Left out when the browser is to load the opening itself. */
  job?: DetailedJob;
  /** The portal said that the opening does not exist or is closed. */
  gone?: boolean;
}

const JobsDetails = ({ job, gone }: JobsDetailsProps) => {
  const {
    isLoading,
    data,
    error,
    refetch,
    appliedJobsQuery,
    savedJobsQuery,
    createJobApplicantFunction,
  }: any = useJobDetail(job);
  if (isLoading) {
    return (
      <div className="text-center pt-24 pb-25">
        <PageMeta title={`${gone ? "Job not available" : "Job details"} | 8848 Digital`} hidden={gone} />
        <div className="spinner-border text-success" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }
  // A failed second read does not take away an opening that is already shown.
  if ((error && !data) || data?.refusal) {
    return (
      <MessagePage title="We could not show this job">
        {data?.refusal || <ErrorNotice message={error?.message || GENERIC_ERROR} onRetry={refetch} />}
      </MessagePage>
    );
  }
  const opening = data?.message?.data;
  const path = jobPath(opening?.name || "");
  return (
    <div>
      <PageMeta
        title={`${nameLine(openingNames(opening)) || "Job details"} | 8848 Digital`}
        description={job && jobMetaDescription(job)}
        path={path}
        hidden={gone}
      />
      {job && <JobPosting job={job} path={path} />}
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

export const getServerSideProps: GetServerSideProps<JobsDetailsProps> = async ({ req, res, params }) => {
  if (isMoveInSite(req)) return { props: {} };
  const job = await openJob(req, openingName(params?.jobID));
  if (!job) return { props: {} };
  if (job === "gone") {
    // The browser still asks: a candidate may follow an application for a closed job here.
    res.statusCode = 404;
    return { props: { gone: true } };
  }
  allowCaching(res);
  return { props: { job } };
};

export default JobsDetails;
