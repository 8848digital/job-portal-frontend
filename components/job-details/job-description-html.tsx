import React, { useEffect, useState } from "react";
import DOMPurify from "dompurify";

interface JobDescriptionHtmlProps {
  html?: string | null;
  /** The words of the description, shown until the HTML is there and cleaned. */
  lines?: string[];
}

// Tags a job description never needs. A form or a style sheet inside a
// description could be used to trick a visitor even without script.
const FORBIDDEN_TAGS = [
  "style",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "option",
];

// Shows the old HTML job description (`custom_job_description`) after
// DOMPurify has removed script and other active content from it.
// DOMPurify needs a browser DOM, so the cleaning runs in an effect: on the
// server and on the first client render the block has only the plain `lines`, if any.
const JobDescriptionHtml = ({ html, lines }: JobDescriptionHtmlProps) => {
  const [cleanHtml, setCleanHtml] = useState<string>("");

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof html !== "string" ||
      html === "" ||
      !DOMPurify.isSupported
    ) {
      setCleanHtml("");
      return;
    }
    setCleanHtml(
      DOMPurify.sanitize(html, {
        USE_PROFILES: { html: true },
        FORBID_TAGS: FORBIDDEN_TAGS,
      })
    );
  }, [html]);

  if (cleanHtml === "" && lines && lines.length > 0) {
    return (
      <div className="description-html font-size-4 text-dark mb-7">
        {lines.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>
    );
  }

  return (
    <div
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
      className="description-html font-size-4 text-dark mb-7"
    />
  );
};

export default JobDescriptionHtml;
