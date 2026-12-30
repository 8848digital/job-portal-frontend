import axios from "axios";
import { CONSTANTS } from "@/services/config/app-config";
import { failureText, readAnswer } from "@/services/api/portal-message";

const NOT_AVAILABLE = "Your resume is not available. Please upload it again.";
const PDF = "application/pdf";

// With PORTAL_URL set, this site's server fetches the file.
const ADDRESS =
  process.env.PORTAL_PROXY === "1"
    ? "/api/portal/file"
    : `${CONSTANTS.API_BASE_URL}${CONSTANTS.API_MANDATE_PARAMS}?version=v2&method=get_resume&entity=profile`;

/**
 * Opens the candidate's own private resume: a PDF in a new tab, any other kind as a
 * download. Returns the text to show when it cannot be opened, else an empty text.
 */
const OpenOwnResume = async (token: string): Promise<string> => {
  // Opened before the call: a browser blocks a tab that is not opened by the click itself.
  const tab = window.open("", "_blank");
  try {
    const { data } = await axios.get<Blob>(ADDRESS, {
      headers: { Authorization: token },
      responseType: "blob",
      timeout: 60000,
    });
    if (/json/i.test(data.type)) {
      tab?.close();
      return readAnswer(JSON.parse(await data.text())).error || NOT_AVAILABLE;
    }
    const url = URL.createObjectURL(data);
    if (data.type === PDF && tab) {
      tab.location.href = url;
    } else {
      tab?.close();
      const link = document.createElement("a");
      link.href = url;
      link.download = data.type === PDF ? "resume.pdf" : /openxml/.test(data.type) ? "resume.docx" : "resume.doc";
      link.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return "";
  } catch (error) {
    tab?.close();
    const missing = axios.isAxiosError(error) && error.response?.status === 404;
    return missing ? NOT_AVAILABLE : failureText(error);
  }
};

export default OpenOwnResume;
