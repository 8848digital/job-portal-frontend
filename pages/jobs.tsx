import JobsListMaster from "@/components/jobs-listing/jobs-listing-master";
import useJobsList from "@/hooks/jobs-list-hook";
import useProfileQuery from "@/hooks/profile_hooks";
import { APIDataTypes } from "@/interfaces/api-data-types";
import type { GetServerSideProps } from "next";
import PageMeta from "@/components/PageMeta";
import type { ListedJob } from "@/server/job-fields";
import { allowCaching, isMoveInSite, openJobs } from "@/server/portal-jobs";
import { useState } from "react";

interface JobsListingProps {
  /** Left out when the browser is to load the openings itself. */
  jobs?: ListedJob[];
}

const JobsListing = ({ jobs }: JobsListingProps) => {
  const {
    jobsListQuery,
    retryJobsList,
    FilterQuery,
    selectedFilters,
    handleApplyFilters,
    createJobApplicantFunction,
    appliedJobsQuery,
    savedJobsQuery,
  }: any = useJobsList(jobs);

  // const [appliedJobsQueryData, setAppliedJobsQueryData] = useState([]);
  // console.log("job listing", jobsListQuery.data);
  return (
    <>
      <PageMeta
        title="Current openings | 8848 Digital"
        description="See all current job openings at 8848 Digital and apply online."
        path="/jobs"
      />
      <JobsListMaster
        jobListIsLoading={jobsListQuery.isLoading}
        jobListData={jobsListQuery.data}
        jobListError={jobsListQuery.error}
        onRetryJobs={retryJobsList}
        onRetryFilters={FilterQuery.refetch}
        filterLoading={FilterQuery.isLoading}
        filterData={FilterQuery.data}
        filterError={FilterQuery.error}
        selectedFilters={selectedFilters}
        handleApplyFilters={handleApplyFilters}
        createJobApplicantFunction={createJobApplicantFunction}
        appliedJobsQuery={appliedJobsQuery.data}
        savedJobsQuery={savedJobsQuery.data}
      />
    </>
  );
};

export const getServerSideProps: GetServerSideProps<JobsListingProps> = async ({ req, res, query }) => {
  if (isMoveInSite(req) || query.filter) return { props: {} };
  const jobs = await openJobs(req);
  if (!jobs) return { props: {} };
  allowCaching(res);
  return { props: { jobs } };
};

export default JobsListing;
