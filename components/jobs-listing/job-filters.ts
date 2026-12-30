// The filters of /jobs as they stand in the address of the page (`?filter=`).

export interface JobFilter {
  /** Heading of the filter, as the portal names it. */
  name: string;
  value: string[];
}

/** The heading of the category filter in the portal's answer. */
const CATEGORY = "Job Category";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Reads the filters of an address; one that cannot be read filters nothing. */
export const readFilters = (query: unknown): JobFilter[] => {
  if (typeof query !== "string" || query === "") return [];
  try {
    const filters: unknown = JSON.parse(query);
    if (!Array.isArray(filters)) return [];
    return filters.filter(isRecord).flatMap(({ name, value }) => {
      const values = Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
      return typeof name === "string" && values.length > 0 ? [{ name, value: values }] : [];
    });
  } catch {
    return [];
  }
};

/** Address of the jobs of one category. */
export const categoryPath = (category: string): string =>
  `/jobs?filter=${encodeURIComponent(JSON.stringify([{ name: CATEGORY, value: [category] }]))}`;
