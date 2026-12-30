import React from "react";
import type { DetailedJob } from "@/server/job-fields";
import { cleanList, cleanText, LIST_SECTIONS, toParagraphs } from "@/components/job-details/job-sections";
import { nameLine, openingNames } from "@/components/job-details/job-names";
import { publicUrl } from "@/services/config/app-config";

// The structured data of an open job (https://schema.org/JobPosting). A value the
// portal does not give is left out; nothing is assumed.

const EMPLOYMENT: Record<string, string> = {
  fulltime: "FULL_TIME",
  parttime: "PART_TIME",
  contract: "CONTRACTOR",
  temporary: "TEMPORARY",
  intern: "INTERN",
  internship: "INTERN",
};
const DATE = /^\d{4}-\d{2}-\d{2}/;
const MAX_META = 160;

const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const paragraphs = (lines: string[]): string => lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("");

/** The description as HTML written here from plain texts. */
const descriptionHtml = (job: DetailedJob): string => {
  const { sections } = job;
  const lists = LIST_SECTIONS.map(({ key, title }) => {
    const items = cleanList(sections[key]).map((item) => `<li>${escapeHtml(item)}</li>`);
    return items.length > 0 ? `<p>${title}</p><ul>${items.join("")}</ul>` : "";
  });
  const written =
    paragraphs(toParagraphs(sections.summary)) + lists.join("") + paragraphs(toParagraphs(sections.additional_details));
  return written || paragraphs(job.description_text) || paragraphs(toParagraphs(job.job_summary));
};

/** One or two sentences about the job for the search result. */
export const jobMetaDescription = (job: DetailedJob): string => {
  const text =
    cleanText(job.sections.summary) || cleanText(job.job_summary) || job.description_text.join(" ");
  const line = text.replace(/\s+/g, " ");
  if (!line) return `${nameLine(openingNames(job))} at 8848 Digital. See the details and apply online.`;
  if (line.length <= MAX_META) return line;
  return `${line.slice(0, MAX_META - 1).replace(/\s+\S*$/, "")}…`;
};

const jobPosting = (job: DetailedJob, path: string) => {
  const description = descriptionHtml(job);
  const { title } = openingNames(job);
  if (!title || !description) return null;
  const types = job.employement_type
    .map((type) => EMPLOYMENT[type.toLowerCase().replace(/[^a-z]/g, "")])
    .filter((type, index, all) => type && all.indexOf(type) === index);
  const remote = job.working_module.length === 1 && /^remote$/i.test(job.working_module[0].trim());
  const site = publicUrl("/");
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title,
    description,
    ...(publicUrl(path) ? { url: publicUrl(path) } : {}),
    ...(DATE.test(job.posted_on || "") ? { datePosted: job.posted_on?.slice(0, 10) } : {}),
    ...(DATE.test(job.closes_on || "") ? { validThrough: job.closes_on?.slice(0, 10) } : {}),
    ...(types.length > 0 ? { employmentType: types } : {}),
    hiringOrganization: {
      "@type": "Organization",
      name: "8848 Digital LLP",
      ...(site ? { logo: publicUrl("/8848_Logo.png") } : {}),
    },
    ...(remote ? { jobLocationType: "TELECOMMUTE" } : {}),
    ...(job.city
      ? { jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.city } } }
      : {}),
  };
};

const JobPosting = ({ job, path }: { job: DetailedJob; path: string }) => {
  const posting = jobPosting(job, path);
  if (!posting) return null;
  // Without "<" no text of the portal can close the script element.
  const json = JSON.stringify(posting).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
};

export default JobPosting;
