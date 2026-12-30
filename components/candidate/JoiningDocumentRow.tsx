import React, { useEffect, useRef, useState } from "react";
import { Spinner } from "react-bootstrap";
import { useSelector } from "react-redux";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import {
  JOINING_DOCUMENT_EXTENSIONS,
  JOINING_DOCUMENT_MAX_MB,
  uploadJoiningDocument,
} from "@/services/api/candidate/candidate-api";
import { JoiningDocument, JoiningDocumentState } from "@/interfaces/candidate-interface";
import useSingleAction from "@/hooks/candidate/use-single-action";
import styles from "@/styles/candidate-pages.module.css";

interface JoiningDocumentRowProps {
  application: string;
  offer: string;
  document: JoiningDocument;
  /** Reads the applications again. */
  onChanged: () => Promise<void>;
}

const STATE_TEXT: Record<JoiningDocumentState, string> = {
  missing: "Waiting for your upload",
  waiting: "Uploaded, being checked",
  done: "Uploaded",
  refused: "Please upload again",
};

const STATE_COLOURS: Record<JoiningDocumentState, { background: string; color: string }> = {
  missing: { background: "#fff0cc", color: "#855d00" },
  waiting: { background: "#e8f0fe", color: "#1a4fb8" },
  done: { background: "#dcfce7", color: "#166534" },
  refused: { background: "#fde8e8", color: "#9b1c1c" },
};

const ACCEPT = JOINING_DOCUMENT_EXTENSIONS.map((extension) => `.${extension}`).join(",");

/** Why a file cannot be sent, or empty when it can. The portal checks again. */
const refusal = (file: File): string => {
  const extension = file.name.split(".").pop()?.toLowerCase() || "";
  if (JOINING_DOCUMENT_EXTENSIONS.indexOf(extension) === -1) {
    return "Only PDF, PNG and JPEG files are accepted.";
  }
  if (file.size === 0) return "The file is empty.";
  if (file.size > JOINING_DOCUMENT_MAX_MB * 1024 * 1024) {
    return `The file is larger than ${JOINING_DOCUMENT_MAX_MB} MB.`;
  }
  return "";
};

/** One joining document: its name, whether it is uploaded, and the upload button. */
const JoiningDocumentRow = ({ application, offer, document, onChanged }: JoiningDocumentRowProps) => {
  const token: string = useSelector(get_access_token)?.token || "";
  const input = useRef<HTMLInputElement>(null);
  const { busy, run } = useSingleAction();
  const [error, setError] = useState("");
  // The portal's receipt, shown until the list read after it carries the new state.
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setNotice("");
  }, [document.state, document.message]);

  const upload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // The same file can be picked again after a failure.
    event.target.value = "";
    if (!file) return;
    const problem = refusal(file);
    if (problem) {
      setError(problem);
      return;
    }
    run("upload", async () => {
      setError("");
      setNotice("");
      const result = await uploadJoiningDocument(token, application, offer, document.document, file);
      if (result.ok) setNotice(result.data.message || "Your document is uploaded.");
      else setError(result.error);
      await onChanged();
    });
  };

  const uploading = busy !== "";
  const canUpload = document.state === "missing" || document.state === "refused";
  const message = notice || document.message;

  return (
    <li className={styles.row}>
      <div>
        <div className="font-size-4 font-weight-semibold text-black-2">{document.document}</div>
        <span className={styles.chip} style={STATE_COLOURS[document.state]}>
          {STATE_TEXT[document.state]}
        </span>
        {message && (
          <p className="font-size-3 text-black-2 mt-2 mb-0" role="status">
            {message}
          </p>
        )}
        {error && (
          <p className="font-size-3 text-danger mt-2 mb-0" role="alert">
            {error}
          </p>
        )}
      </div>
      {canUpload && (
        <>
          <button
            type="button"
            className="btn btn-green btn-sm"
            onClick={() => input.current?.click()}
            disabled={uploading}
            aria-label={`${document.state === "refused" ? "Upload again" : "Upload"}: ${document.document}`}
          >
            {uploading ? (
              <>
                <Spinner animation="border" size="sm" className="mr-2" />
                Uploading…
              </>
            ) : document.state === "refused" ? (
              "Upload again"
            ) : (
              "Upload"
            )}
          </button>
          <input
            ref={input}
            type="file"
            accept={ACCEPT}
            style={{ display: "none" }}
            onChange={upload}
            disabled={uploading}
            tabIndex={-1}
            aria-hidden="true"
          />
        </>
      )}
    </li>
  );
};

export default JoiningDocumentRow;
