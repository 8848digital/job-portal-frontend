import { CONSTANTS } from "@/services/config/app-config";
import axios from "axios";
import { failedAnswer, readAnswer } from "@/services/api/portal-message";

// Uploads a resume through the portal's own guest call (entity `resume_upload`,
// method `upload`). No key is sent. The whole axios response is returned: the
// callers read `file_url`, or `error` when the portal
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
    timeout: 60000,
  };
  await axios
    .post(
      `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}`,
      formData,
      config
    )
    .then((res) => {
      response = readAnswer(res.data);
    })
    .catch((err) => {
      response = failedAnswer(err);
    });
  return response;
};

export default UploadFileApi;
