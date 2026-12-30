import React from "react";
import { valuesOf } from "@/components/job-details/job-names";

interface JobTagsProps {
  workingModule?: unknown;
  employmentType?: unknown;
  className?: string;
}

/** Where and how the work is done, on a job card; nothing for what the portal does not say. */
const JobTags = ({ workingModule, employmentType, className = "" }: JobTagsProps) => {
  const tags = [
    { values: valuesOf(workingModule), color: "text-denim", icon: "icon icon-pin-3" },
    { values: valuesOf(employmentType), color: "text-orange", icon: "fa fa-briefcase" },
  ].filter((tag) => tag.values.length > 0);
  if (tags.length === 0) return null;
  return (
    <ul className={`list-unstyled mb-1 card-tag-list ${className}`}>
      {tags.map((tag) => (
        <li key={tag.icon}>
          <a className={`bg-regent-opacity-15 ${tag.color} font-size-3 rounded-3`}>
            <i className={`${tag.icon} mr-2 font-weight-bold`}></i> {tag.values.join(" / ")}
          </a>
        </li>
      ))}
    </ul>
  );
};

export default JobTags;
