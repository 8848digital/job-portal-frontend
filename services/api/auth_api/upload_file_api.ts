import { CONSTANTS } from "@/services/config/app-config";
import axios from "axios";

// Uploads a resume through the portal's own guest call (entity `resume_upload`,
// method `upload`). No key is sent. The whole axios response is returned: the
// callers read `data.message.file_url`, or `data.message.error` when the portal
// refuses the file.
const UploadFileApi = async (request: any) => {
  let response: any;
  const version = CONSTANTS.VERSION;
  const method = "upload";
  const entity = "resume_upload";

  const formData = new FormData();
  formData.append("version", version);
  formData.append("method", method);
  formData.append("entity", entity);
  formData.append("file", request.file);

  const config = {
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "application/json",
    },
  };
  await axios
    .post(
      `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}`,
      formData,
      config
    )
    .then((res) => {
      response = res;
    })
    .catch((err) => {
      if (err.code === "ECONNABORTED") {
        response = "Request timed out";
      } else if (err.code === "ERR_BAD_REQUEST") {
        response = "Bad Request";
      } else if (err.code === "ERR_INVALID_URL") {
        response = "Invalid URL";
      } else {
        response = err;
      }
    });
  return response;
};

export default UploadFileApi;
