import React from "react";

interface ErrorNoticeProps {
  /** A text that may be shown, see services/api/portal-message.ts. */
  message: string;
  onRetry?: () => void;
}

/** One plain sentence about a part of the page that did not load, and a way to try again. */
const ErrorNotice = ({ message, onRetry }: ErrorNoticeProps) => (
  <p className="font-size-4" role="alert">
    {message}{" "}
    {onRetry && (
      <button
        type="button"
        className="btn btn-link p-0 font-size-4 align-baseline"
        style={{ minWidth: 0, height: "auto", lineHeight: 1.5 }}
        onClick={() => onRetry()}
      >
        Try again
      </button>
    )}
  </p>
);

export default ErrorNotice;
