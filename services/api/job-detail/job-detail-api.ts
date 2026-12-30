import { CONSTANTS } from "@/services/config/app-config";
import axios from "axios";
import { failureText, readAnswer } from "@/services/api/portal-message";

/** The name of an opening from the address of its page. */
export const openingName = (jobID: unknown): string => {
  const name = String(jobID ?? "");
  try {
    return decodeURIComponent(name);
  } catch {
    // A "%" that is not an escape: the name is used as it is.
    return name;
  }
};

/** An opening as `{message: {data}}`, or `{refusal}` with a text to show. Throws when the call itself fails. */
const GETJobDetailAPI = async (jobID: any) => {
  const name = openingName(jobID);
  const body = await axios
    .get(
      `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}?version=${CONSTANTS.VERSION}&method=job_opening_details&entity=job_opening&name=${encodeURIComponent(name)}`,
      {
        timeout: 5000, // Timeout after 5 seconds
      }
    )
    .then((res) => res.data)
    .catch((err) => {
      throw new Error(failureText(err));
    });
  const answer = readAnswer(body);
  if (answer.msg === "success" && answer.data) return { message: { data: answer.data } };
  // An older portal answers an unknown opening with an empty object.
  const unknown = typeof body === "object" && body !== null && !body.message;
  return { refusal: unknown ? "This job is not available any more." : answer.error };
};

export default GETJobDetailAPI;
