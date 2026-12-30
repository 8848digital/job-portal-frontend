import JobsListMaster from "@/components/jobs-listing/jobs-listing-master";
import useJobsList from "@/hooks/jobs-list-hook";
import useProfileQuery from "@/hooks/profile_hooks";
import { APIDataTypes } from "@/interfaces/api-data-types";
import Head from "next/head";
import { useState } from "react";

const JobsListing = () => {
  const {
    jobsListQuery,
    retryJobsList,
    FilterQuery,
    selectedFilters,
    handleApplyFilters,
    createJobApplicantFunction,
    appliedJobsQuery,
    savedJobsQuery,
  }: any = useJobsList();

  // const [appliedJobsQueryData, setAppliedJobsQueryData] = useState([]);
  // console.log("job listing", jobsListQuery.data);
  return (
    <>
      <Head>
        <title>Current openings | 8848 Digital</title>
      </Head>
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

export default JobsListing;
