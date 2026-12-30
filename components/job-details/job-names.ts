// How an opening is named on the pages. An opening of the portal has its title in
// `job_title`; a row of the applied or saved jobs has the id of the opening there
// and the title in `opening_title`. An older portal sends no title: the
// designation is then shown, as before.

const field = (row: unknown, name: string): string => {
  if (typeof row !== "object" || row === null) return "";
  const value = (row as Record<string, unknown>)[name];
  return typeof value === "string" ? value.trim() : "";
};

export interface JobNames {
  title: string;
  /** The designation, only when it says something else than the title. */
  role: string;
}

const names = (title: string, designation: string): JobNames => ({
  title: title || designation,
  role: title && designation.toLowerCase() !== title.toLowerCase() ? designation : "",
});

/** The names of an opening. */
export const openingNames = (job: unknown): JobNames => names(field(job, "job_title"), field(job, "designation"));

/** The names of an applied or saved job, or of an application. */
export const applicationNames = (row: unknown): JobNames => {
  const { title, role } = names(field(row, "opening_title"), field(row, "designation"));
  // An application HR added can be for an opening that is not on this site.
  return { title: title || field(row, "job_title") || "Your application", role };
};

export const GONE = "This job is no longer available";

/**
 * The id of the opening an application can link to; empty when there is no opening to open:
 * HR added the application without one, or the opening was deleted. The portal then sends an
 * empty `opening_title`. An older portal does not send the title at all, and the link stays.
 */
export const linkedOpening = (row: unknown): string => (openingGone(row) ? "" : field(row, "job_title"));

/** Tells whether an application is for an opening that does not exist any more. */
export const openingGone = (row: unknown): boolean =>
  field(row, "job_title") !== "" && (row as Record<string, unknown>).opening_title === "";

/** Both names in one line, for the title of a page. */
export const nameLine = ({ title, role }: JobNames): string => (role ? `${title} (${role})` : title);

/**
 * Tells for an opening whether one of the rows (applied or saved jobs) is about it.
 * Rows are compared by the id of the opening; only a row without one, from an older
 * portal, by its designation.
 */
export const openingMatcher = (rows: unknown): ((job: unknown) => boolean) => {
  const openings = new Set<string>();
  const designations = new Set<string>();
  (Array.isArray(rows) ? rows : []).forEach((row) => {
    const opening = field(row, "job_title");
    if (opening) openings.add(opening);
    else designations.add(field(row, "designation"));
  });
  return (job) => {
    const designation = field(job, "designation");
    return openings.has(field(job, "name")) || (designation !== "" && designations.has(designation));
  };
};

/** The values of a field that is a text, a list of texts or not there. */
export const valuesOf = (value: unknown): string[] =>
  (Array.isArray(value) ? value : [value])
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item !== "");

/** The start of a text, with "..." only when something is left out; empty without a text. */
export const shortText = (value: unknown, length: number): string => {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length > length ? `${text.slice(0, length).trim()}...` : text;
};
