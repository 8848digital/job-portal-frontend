import { useMutation } from "react-query";
import axios from "axios";
import { CONSTANTS } from "@/services/config/app-config";

const getAccessTokenApi = async (usr: any, pwd: any) => {
  let response: any;
  const config = {
    headers: {
      Accept: "application/json",
    },
    withCredentials: true,
  };
  await axios
    .post(
      `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}?version=v1&method=get_access_token&entity=access_token`,
      // The address and password travel in the form body, not in the address of
      // the call, so they stay out of server logs and browser history.
      new URLSearchParams({ usr: String(usr ?? ""), pwd: String(pwd ?? "") }),
      {
        ...config,
        timeout: 5000,
      }
    )
    .then((res) => {
      response = res.data.message;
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

export default getAccessTokenApi;
