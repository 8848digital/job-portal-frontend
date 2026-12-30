import axios from "axios";
import { failureText, readList } from "@/services/api/portal-message";
import { CONSTANTS } from "../../config/app-config";
import { API_CONFIG, TIMEOUT } from "../../config/api-config";

const GetJobsListAPI = async (query?: any) => {
  let params: any;

  if (Object.keys(query)?.length > 0) {
    params = `?version=${
      CONSTANTS.VERSION
    }&method=job_opening_list&entity=job_opening&job_category=${encodeURIComponent(
      JSON.stringify(query)
    )}`;
  } else {
    params = `?version=${CONSTANTS.VERSION}&method=job_opening_list&entity=job_opening`;
  }

  // Throws an Error with a text to show.
  const body = await axios
    .get(`${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}${params}`, {
      ...API_CONFIG,
      timeout: TIMEOUT,
    })
    .then((res) => res.data)
    .catch((err) => {
      throw new Error(failureText(err));
    });
  return readList(body);
};
export default GetJobsListAPI;
