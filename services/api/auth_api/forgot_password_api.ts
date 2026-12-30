import {CONSTANTS} from "@/services/config/app-config"
import axios from "axios";
import { failedAnswer, readAnswer } from "@/services/api/portal-message";


const ForgetPasswordLinkAPI =async (email?:any, token?:any) => {

    let response: any;
    const version = CONSTANTS.VERSION;
    const method = "send_reset_link";
    const entity = "registration";

    const params = `?version=${version}&method=${method}&entity=${entity}`;
    // token_ready: the reset page sends the token of the mailed link back.
    const link:any = encodeURIComponent(`${CONSTANTS.SITE_URL}/reset-password`)
    const config = {
        headers: {
            Accept: "application/json",
            // Authorization: token,
        },
        timeout: 5000,
    };
    await axios
        .post(
            `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}${params}&email=${encodeURIComponent(email ?? "")}&link=${link}&token_ready=1`,undefined,config)
        .then((res) => {
            response = readAnswer(res.data);
        })
        .catch((err) => {
            response = failedAnswer(err);
        });
    return response;
}

export default ForgetPasswordLinkAPI;