import { CONSTANTS } from "@/services/config/app-config";
import axios from "axios";

const LogoutFetch = async () => {
  // Through this site no session of the portal is ever started: there is nothing to end.
  if (process.env.PORTAL_PROXY === "1") return;
  // The visitor is signed out in this browser whatever the portal answers.
  await axios
    .post(`${CONSTANTS.API_BASE_URL}/api/method/logout`, undefined, { timeout: 5000 })
    .catch(() => undefined);
};

const LogoutList = () => LogoutFetch();

export default LogoutList;
