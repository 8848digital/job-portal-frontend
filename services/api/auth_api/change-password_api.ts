import { CONSTANTS } from "@/services/config/app-config";
import axios from "axios";


const ChangePasswordAPI = async (old_password?: any, new_password?: any, token?: any) => {

    let response: any;
    const version = CONSTANTS.VERSION;
    const method = "change_password";
    const entity = "registration";

    const params = `?version=${version}&method=${method}&entity=${entity}`;
    const config = {
        headers: {
            Accept: "application/json",
            Authorization: token,
        },
        timeout: 5000,
    };
    await axios
        .post(
            `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}${params}`,
            // Both passwords travel in the form body, not in the address of the call.
            new URLSearchParams({
                old_password: String(old_password ?? ""),
                new_password: String(new_password ?? ""),
            }),
            config)
        .then((res) => {
            response = res?.data?.message?.msg;
            console.log(response, "pass change response in api");
        })
        .catch((err) => {
            console.log(err, "response in api");
        });
    return response;
}

export default ChangePasswordAPI;
