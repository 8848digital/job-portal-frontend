import { CONSTANTS } from "@/services/config/app-config";
import axios from "axios";
import { failedAnswer, readAnswer } from "@/services/api/portal-message";

const RegisterPost = async (request: any) => {
  let response: any;
  const version = CONSTANTS.VERSION;
  const method = "customer_signup";
  const entity = "registration";
  const params = `?version=${version}&method=${method}&entity=${entity}`;

  const formData = new FormData();
  formData.append("email", request.email);
  formData.append("password", request.password);
  formData.append("name", request.name);
  formData.append("phone_number", request.phone_number);
  formData.append("city", request.city);
  formData.append("resume", request.resume);
  formData.append("version", version); // Add version to formData
  formData.append("method", method); // Add method to formData
  formData.append("entity", entity); // Add entity to formData
  const config = {
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "application/json",
    },
    timeout: 5000,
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

export default RegisterPost;
