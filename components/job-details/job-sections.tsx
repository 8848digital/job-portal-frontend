import React from "react";

export interface JobSections {
  summary?: string | null;
  responsibilities?: string[] | null;
  requirements?: string[] | null;
  nice_to_have?: string[] | null;
  benefits?: string[] | null;
  additional_details?: string | null;
}

interface JobSectionsProps {
  sections?: JobSections | null;
}

export const LIST_SECTIONS: { key: "responsibilities" | "requirements" | "nice_to_have" | "benefits"; title: string }[] = [
  { key: "responsibilities", title: "Responsibilities" },
  { key: "requirements", title: "Requirements" },
  { key: "nice_to_have", title: "Nice to Have" },
  { key: "benefits", title: "Benefits" },
];

// The API answer is not trusted to match the type, so every value is checked.
export const cleanText = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

export const cleanList = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.map(cleanText).filter((item) => item !== "")
    : [];

export const toParagraphs = (value: unknown): string[] =>
  cleanText(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "");

// True when at least one section has something to show. The job details page
// uses it to choose between the sections and the old HTML description.
export const hasSectionContent = (sections?: JobSections | null): boolean => {
  if (!sections || typeof sections !== "object") return false;
  return (
    cleanText(sections.summary) !== "" ||
    cleanText(sections.additional_details) !== "" ||
    LIST_SECTIONS.some(({ key }) => cleanList(sections[key]).length > 0)
  );
};

// Shows the job description sections as plain text in React elements.
// Section text is never used as HTML.
const JobSectionsView = ({ sections }: JobSectionsProps) => {
  if (!sections || !hasSectionContent(sections)) return null;

  const summary = toParagraphs(sections.summary);
  const additionalDetails = toParagraphs(sections.additional_details);

  return (
    <div className="font-size-4 text-dark mb-7">
      {summary.length > 0 && (
        <div className="mb-7">
          <h4 className="font-size-5 font-weight-semibold text-black-2 mb-4">
            Summary
          </h4>
          {summary.map((paragraph, index) => (
            <p className="font-size-4 text-dark mb-3" key={index}>
              {paragraph}
            </p>
          ))}
        </div>
      )}

      {LIST_SECTIONS.map(({ key, title }) => {
        const items = cleanList(sections[key]);
        if (items.length === 0) return null;
        return (
          <div className="mb-7" key={key}>
            <h4 className="font-size-5 font-weight-semibold text-black-2 mb-4">
              {title}
            </h4>
            <ul className="pl-6 mb-0">
              {items.map((item, index) => (
                <li className="font-size-4 text-dark mb-2" key={index}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      {additionalDetails.length > 0 && (
        <div className="mb-7">
          <h4 className="font-size-5 font-weight-semibold text-black-2 mb-4">
            Additional Details
          </h4>
          {additionalDetails.map((paragraph, index) => (
            <p className="font-size-4 text-dark mb-3" key={index}>
              {paragraph}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobSectionsView;
