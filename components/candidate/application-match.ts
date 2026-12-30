import { CandidateApplication } from "@/interfaces/candidate-interface";

const field = (row: unknown, name: string): string => {
  if (typeof row !== "object" || row === null) return "";
  const value = (row as Record<string, unknown>)[name];
  return typeof value === "string" ? value : "";
};

/**
 * The portal application that belongs to a row of the applied-jobs list:
 * the same application id, or else the same opening.
 */
export const findApplication = (
  applications: CandidateApplication[] | undefined,
  row: unknown
): CandidateApplication | undefined => {
  if (!applications || applications.length === 0) return undefined;
  const name = field(row, "name");
  const opening = field(row, "job_title");
  return (
    applications.find((item) => name !== "" && item.application === name) ||
    applications.find((item) => opening !== "" && item.job_title === opening)
  );
};

/** The applications that no row of the applied-jobs list shows. */
export const applicationsWithoutRow = (
  applications: CandidateApplication[] | undefined,
  rows: unknown
): CandidateApplication[] => {
  if (!applications) return [];
  const shown = (Array.isArray(rows) ? rows : []).map((row) => findApplication(applications, row));
  return applications.filter((item) => shown.indexOf(item) === -1);
};
