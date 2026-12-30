import { CONSTANTS } from "@/services/config/app-config";
import axios from "axios";
import { failureText, readList } from "@/services/api/portal-message";

const GetAppliedJobAPI = async (token: any) => {
  const version = CONSTANTS.VERSION;
  const method = "get_applied_jobs";
  const entity = "job_applicant";

  const params = `?version=${version}&method=${method}&entity=${entity}`;
  const config = {
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "application/json",
      Authorization: token,
    },
    timeout: 5000,
  };
  // Throws an Error with a text to show.
  const body = await axios
    .get(
      `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}${params}`,
      config
    )
    .then((res) => res.data)
    .catch((err) => {
      throw new Error(failureText(err));
    });
  return readList(body);
};

export default GetAppliedJobAPI;
