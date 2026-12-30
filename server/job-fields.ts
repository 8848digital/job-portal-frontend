import { textLines } from "@/server/html-text";

// The fields of an opening that a page built on the server may hold: those the
// page shows, and the dates and the city for the structured data. Nothing else of
// the portal's answer reaches a page.

type Row = Record<string, unknown>;

const text = (value: unknown): string | null => (typeof value === "string" ? value : null);
const texts = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

/** One opening of the list, as the cards on /jobs read it. */
export const listedJob = (row: Row) => ({
  name: text(row.name),
  job_title: text(row.job_title),
  designation: text(row.designation),
  modified: text(row.modified),
  // One more than a card shows, so that it can tell whether something is left out.
  job_summary: text(row.job_summary)?.trim().slice(0, 81) ?? null,
  ...("working_module" in row ? { working_module: text(row.working_module) } : {}),
  ...("employement_type" in row ? { employement_type: text(row.employement_type) } : {}),
});

/** One opening, as the job details page reads it. */
export const detailedJob = (row: Row, name: string) => {
  const sections = (typeof row.sections === "object" && row.sections !== null ? row.sections : {}) as Row;
  return {
    name: text(row.name) ?? name,
    job_title: text(row.job_title),
    designation: text(row.designation),
    modified: text(row.modified),
    employement_type: texts(row.employement_type),
    working_module: texts(row.working_module),
    soft_skills: texts(row.soft_skills),
    technical_skills: texts(row.technical_skills),
    has_assessment: row.has_assessment === true || row.has_assessment === 1,
    sections: {
      summary: text(sections.summary),
      responsibilities: texts(sections.responsibilities),
      requirements: texts(sections.requirements),
      nice_to_have: texts(sections.nice_to_have),
      benefits: texts(sections.benefits),
      additional_details: text(sections.additional_details),
    },
    /** The words of the old HTML description; the browser asks for the HTML itself. */
    description_text: textLines(row.job_description),
    job_summary: textLines(row.job_summary).join("\n"),
    posted_on: text(row.posted_on),
    closes_on: text(row.closes_on),
    city: text(row.city) || text(row.location),
  };
};

export type ListedJob = ReturnType<typeof listedJob>;
export type DetailedJob = ReturnType<typeof detailedJob>;

/** The same value without any address of the portal in its texts. */
export const withoutAddress = <T>(value: T, origin: string): T => {
  const host = new URL(origin).host.replace(/[.[\]]/g, "\\$&");
  const address = new RegExp(`(?:https?:)?//${host}(?![\\w.-])\\S*|(?<![\\w.@-])${host}(?![\\w-])`, "gi");
  const strip = (item: unknown): unknown => {
    if (typeof item === "string") return item.replace(address, "");
    if (Array.isArray(item)) return item.map(strip);
    if (typeof item !== "object" || item === null) return item;
    const kept: Row = {};
    Object.entries(item).forEach(([key, inner]) => {
      kept[key] = strip(inner);
    });
    return kept;
  };
  return strip(value) as T;
};
