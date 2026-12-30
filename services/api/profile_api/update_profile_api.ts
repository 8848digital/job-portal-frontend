import { CONSTANTS } from "@/services/config/app-config";
import axios from "axios";
import { failedAnswer, readAnswer } from "@/services/api/portal-message";

const UpdateProfileAPI = async (token: any, data: any) => {
  let response: any;
  const version = CONSTANTS.VERSION;
  const method = "update_profile";
  const entity = "profile";

  const params = `?version=${version}&method=${method}&entity=${entity}`;

  const body = {
    version,
    method,
    entity,
    name: data.name,
    phone_number: data.phone_number,
    city: data.city,
    ...(data.resume ? { resume: data.resume } : {}),
  };

  const config = {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: token,
    },
    timeout: 10000,
  };

  await axios
    .put(
      `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}${params}`,
      body,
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

export default UpdateProfileAPI;
