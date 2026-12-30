import { CONSTANTS } from "@/services/config/app-config"
import axios from "axios";
import { failedAnswer, readAnswer } from "@/services/api/portal-message";


const ResetPasswordAPI = async (email?: any, new_password?: any, resetToken?: any) => {

    let response: any;
    const version = CONSTANTS.VERSION;
    const method = "reset_password";
    const entity = "registration";

    const params = `?version=${version}&method=${method}&entity=${entity}`;
    const config = {
        headers: {
            Accept: "application/json",
            // Authorization: token,
        },
        timeout: 5000,
    };
    await axios
        .post(
            `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}${params}`,
            // The new password travels in the form body, not in the address of the call.
            new URLSearchParams({
                email: String(email ?? ""),
                new_password: String(new_password ?? ""),
                // Part of the mailed link when the portal asks for it ("Password reset check": Token).
                ...(typeof resetToken === "string" && resetToken ? { token: resetToken } : {}),
            }),
            config)
        .then((res) => {
            response = readAnswer(res.data);
        })
        .catch((err) => {
            response = failedAnswer(err);
        });
    return response;
}

export default ResetPasswordAPI;
