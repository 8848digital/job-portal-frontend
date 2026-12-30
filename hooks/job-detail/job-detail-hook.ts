import GETJobDetailAPI from "@/services/api/job-detail/job-detail-api";
import CreateJobApplicantAPI from "@/services/api/jobs-list/create-job-applicant";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { GENERIC_ERROR } from "@/services/api/portal-message";
import useProfileQuery from "../profile_hooks";
import { forgetReferral, referralFor, rememberReferral } from "./referral";
import { visitSource } from "../visit-source";
import type { DetailedJob } from "@/server/job-fields";

/** `serverJob` is the opening the page was built with; it is shown at once and read again. */
const useJobDetail = (serverJob?: DetailedJob) => {
  const router = useRouter();
  const { query } = useRouter();
  const [detailData, setDetailData] = useState<any>({});
  const tokenFromStore = useSelector(get_access_token);

  const { isLoading, data, error, refetch } = useQuery<any, any>({
    queryKey: ["job-detail", query.jobID],
    queryFn: () => GETJobDetailAPI(query.jobID),
    enabled: Boolean(query.jobID),
    retry: 1,
    initialData: serverJob ? { message: { data: serverJob } } : undefined,
  });

  // A referral link's code (`?ref=`) is kept for this opening until the candidate applies.
  useEffect(() => {
    if (router.isReady) rememberReferral(query.jobID, query.ref);
  }, [router.isReady, query.jobID, query.ref]);

  const {
    appliedJobsQuery,
    savedJobsQuery,
    fetchAppliedJobsData,
    fetchSavedJobsData,
  } = useProfileQuery();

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
      // Sent with an application only, not when a job is saved.
      const referral =
        status === "Apply" ? referralFor(name) || referralFor(query.jobID) : "";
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
          if (status === "Apply") {
            forgetReferral(name);
            forgetReferral(query.jobID);
          }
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

  return {
    isLoading,
    data,
    error,
    refetch,
    detailData,
    appliedJobsQuery,
    savedJobsQuery,
    createJobApplicantFunction,
  };
};

export default useJobDetail;
