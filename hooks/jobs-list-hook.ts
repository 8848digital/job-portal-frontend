import CreateJobApplicantAPI from "@/services/api/jobs-list/create-job-applicant";
import GetFiltersListAPI from "@/services/api/jobs-list/filter-list-api";
import GetJobsListAPI from "@/services/api/jobs-list/jobs-list-api";
import { toast } from "react-toastify";
import { GENERIC_ERROR } from "@/services/api/portal-message";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import useProfileQuery from "./profile_hooks";
import { forgetReferral, referralFor } from "./job-detail/referral";
import { visitSource } from "./visit-source";
import type { ListedJob } from "@/server/job-fields";

/** `serverJobs` are the openings the page was built with; they are shown at once and read again. */
const useJobsList = (serverJobs?: ListedJob[]) => {
  // console.log("query client check");
  const router = useRouter();
  const tokenFromStore = useSelector(get_access_token);
  const queryClient = useQueryClient();

  let designationSet: any;

  const [jobsListQuery, setJobsListQuery] = useState<any>({
    isLoading: !serverJobs,
    data: serverJobs || [],
    error: "",
  });
  const hasServerJobs = useRef(Boolean(serverJobs));
  const [selectedFilters, setSelectedFilters] = useState<any>([]);
  // const JobsListQuery: any = useQuery({
  //   queryFn: (filters?: any) => GetJobsListAPI(filters),
  //   queryKey: ["jobs-list"],
  //   enabled: true,
  // });

  const {
    appliedJobsQuery,
    savedJobsQuery,
    fetchAppliedJobsData,
    fetchSavedJobsData,
  } = useProfileQuery();

  const FilterQuery = useQuery({
    queryKey: ["filters-list"],
    queryFn: () => GetFiltersListAPI(),
    staleTime: 300000, // 5 minutes in milliseconds
    cacheTime: 600000, // 10 minutes in milliseconds
  });

  const handleApplyFilters = async (event: any) => {
    let duplicateFilters: any;
    const section = event.target.name;
    const filterValue = event.target.value;
    const isChecked = event.target.checked;

    await setSelectedFilters((prevFilters: any) => {
      let updatedFilters = [...prevFilters];

      const existingSectionIndex = prevFilters.findIndex(
        (filter: any) => filter.name === section
      );

      if (existingSectionIndex !== -1) {
        if (isChecked) {
          // Check if the filterValue is not already in the values array
          if (
            !updatedFilters[existingSectionIndex].value.includes(filterValue)
          ) {
            updatedFilters[existingSectionIndex].value.push(filterValue);
          }
        } else {
          updatedFilters[existingSectionIndex].value = updatedFilters[
            existingSectionIndex
          ].value.filter((val: any) => val !== filterValue);
          if (updatedFilters[existingSectionIndex].value.length === 0) {
            updatedFilters = updatedFilters.filter(
              (filter) => filter.name !== section
            );
          }
        }
      } else if (isChecked) {
        updatedFilters.push({ name: section, value: [filterValue] });
      }

      // return updatedFilters;
      duplicateFilters = [...updatedFilters];
      return updatedFilters;
    });

    // Construct the filterString
    const filterString = encodeURIComponent(
      JSON.stringify(
        duplicateFilters.map((filter: any) => ({
          name: filter.name,
          value: Array.from(new Set(filter.value)), // Remove duplicates
        }))
      )
    );

    // Construct the new URL
    let url = router.asPath.split("?")[0]; // Get the URL without existing query params
    if (filterString !== "") {
      url += `?filter=${filterString}`;
    }
    // console.log("filters", duplicateFilters);

    // Use the new URL for navigation

    // Only the list changes: the page is not asked from the server again.
    await router.push(url, undefined, { shallow: true });
  };

  const getJobsListingDataFunction = async () => {
    // The first read of a page that already has its openings happens unseen.
    const unseen = hasServerJobs.current && !router?.query?.filter;
    hasServerJobs.current = false;
    if (!unseen) {
      setJobsListQuery({
        isLoading: true,
        data: [],
        error: "",
      });
    }
    let url_query: any = [];
    if (router?.query?.filter) {
      try {
        JSON.parse(`${router.query.filter}`).forEach((item: any) => {
          url_query.push(...item.value);
        });
      } catch {
        // An address with a filter that cannot be read lists every job.
        url_query = [];
      }
    }
    try {
      const data: any = await GetJobsListAPI(url_query);
      setJobsListQuery({ isLoading: false, data, error: "" });
    } catch (error: any) {
      if (unseen) return;
      setJobsListQuery({ isLoading: false, data: [], error: error?.message || GENERIC_ERROR });
    }
  };

  const createJobApplicantFunction = async (
    designation: string,
    name: string,
    status: string,
    resume?: string,
    consent?: number
  ) => {
    if (
      tokenFromStore.token !== "" &&
      tokenFromStore.token !== null &&
      tokenFromStore.token !== undefined
    ) {
      // The code of a referral link opened earlier for this opening, see referral.ts.
      const referral = status === "Apply" ? referralFor(name) : "";
      const callAPIForCreatingJobApplicant = await CreateJobApplicantAPI(
        tokenFromStore.token,
        designation,
        name,
        status,
        resume,
        consent,
        referral,
        status === "Apply" ? visitSource() : undefined
      );
      // console.log(
      //   "applicant creation api successfull in hook",
      //   callAPIForCreatingJobApplicant
      // );

      if (callAPIForCreatingJobApplicant?.status === 200) {
        if (callAPIForCreatingJobApplicant?.data?.message?.msg === "success") {
          if (status === "Apply") forgetReferral(name);
          toast.success(status === "Apply" ? "Your application has been received!" : "Job saved.", {
            autoClose: 3000,
            className: "custom-toast", // Close the notification after 3 seconds
          });
        } else {
          if (status !== "Apply") {
            toast.error(callAPIForCreatingJobApplicant?.data?.message?.error || GENERIC_ERROR, {
              autoClose: 5000,
              className: "custom-toast", // Close the notification after 5 seconds
            });
          }
        }
      } else {
        if (status !== "Apply") {
          toast.error(callAPIForCreatingJobApplicant?.data?.message?.error || GENERIC_ERROR, {
            autoClose: 5000,
            className: "custom-toast", // Close the notification after 5 seconds
          });
        }
      }

      await fetchAppliedJobsData();
      await fetchSavedJobsData();
      return callAPIForCreatingJobApplicant;
    } else {
      router.push("/login");
    }
  };

  useEffect(() => {
    getJobsListingDataFunction();
  }, [router.query]);

  return {
    jobsListQuery,
    retryJobsList: getJobsListingDataFunction,
    FilterQuery,
    selectedFilters,
    handleApplyFilters,
    createJobApplicantFunction,
    appliedJobsQuery,
    savedJobsQuery,
  };
};

export default useJobsList;