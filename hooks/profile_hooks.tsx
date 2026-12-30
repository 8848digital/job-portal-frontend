import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { GENERIC_ERROR } from "@/services/api/portal-message";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import GetAppliedJobAPI from "@/services/api/profile_api/applied_jobs_api";
import GetProfileAPI from "@/services/api/profile_api/profile_api";
import GetSavedJobAPI from "@/services/api/profile_api/saved_jobs_api";

const useProfileQuery = () => {
  const dispatch = useDispatch();
  const token = useSelector(get_access_token);

  const [profileQuery, setProfileQuery] = useState<any>({
    isLoading: true,
    data: [],
    error: "",
  });
  const [appliedJobsQuery, setAppliedJobsQuery] = useState<any>({
    isLoading: true,
    data: [],
    error: "",
  });
  const [savedJobsQuery, setSavedJobsQuery] = useState<any>({
    isLoading: true,
    data: [],
    error: "",
  });

  const fetchProfileData = async () => {
    try {
      const response = await GetProfileAPI(token.token);
      setProfileQuery({
        isLoading: false, // Set isLoading to false when data is successfully fetched
        data: response,
        error: "",
      });
    } catch (error: any) {
      setProfileQuery({
        isLoading: false, // Set isLoading to false when there's an error
        data: [],
        error: error?.message || GENERIC_ERROR,
      });
    }
  };

  const fetchAppliedJobsData = async () => {
    try {
      const response = await GetAppliedJobAPI(token.token);
      setAppliedJobsQuery({
        isLoading: false, // Set isLoading to false when data is successfully fetched
        data: response,
        error: "",
      });
    } catch (error: any) {
      setAppliedJobsQuery({
        isLoading: false, // Set isLoading to false when there's an error
        data: [],
        error: error?.message || GENERIC_ERROR,
      });
    }
  };

  const fetchSavedJobsData = async () => {
    try {
      const response = await GetSavedJobAPI(token.token);
      setSavedJobsQuery({
        isLoading: false, // Set isLoading to false when data is successfully fetched
        data: response,
        error: "",
      });
    } catch (error: any) {
      setSavedJobsQuery({
        isLoading: false, // Set isLoading to false when there's an error
        data: [],
        error: error?.message || GENERIC_ERROR,
      });
    }
  };

  useEffect(() => {
    fetchProfileData();
    fetchAppliedJobsData();
    fetchSavedJobsData();
  }, [token]);

  // console.log("profile data", setProfileQuery);
  // console.log("applied jobs data", setAppliedJobsQuery);
  // console.log("saved jobs data", setSavedJobsQuery);

  return {
    profileQuery,
    appliedJobsQuery,
    savedJobsQuery,
    fetchProfileData,
    fetchAppliedJobsData,
    fetchSavedJobsData,
  };
};

export default useProfileQuery;
