import { applied_jobs_data } from "@/datasets/applied-jobs";
import { ProfileInterface } from "@/interfaces/profile-interface";
import { FIELDS, jobPath } from "@/services/config/app-config";
import ResumeScore from "@/components/ResumeScore";
import Link from "next/link";
import JobTags from "@/components/JobTags";
import { applicationNames, shortText } from "@/components/job-details/job-names";
import React from "react";
import { CandidateApplication } from "@/interfaces/candidate-interface";
import { readStatus } from "@/services/api/candidate/candidate-api";
import ApplicationProgress from "@/components/candidate/ApplicationProgress";
import ApplicationStatusView from "@/components/candidate/ApplicationStatusView";
import {
  applicationsWithoutRow,
  findApplication,
} from "@/components/candidate/application-match";

interface ProfileJobsCardProps extends ProfileInterface {
  /** The candidate's applications from the portal; given only for the applied list. */
  applications?: CandidateApplication[];
  onApplicationsChanged?: () => Promise<void>;
}

const nothingToRefresh = async () => {};

const ProfileJobsCard = ({
  isLoading,
  data,
  error,
  applications,
  onApplicationsChanged = nothingToRefresh,
}: ProfileJobsCardProps) => {
  return (
    <>
      {data?.map((job: any, index: any) => {
        // What the portal tells about this application; without it the card is as before.
        const application = findApplication(applications, job);
        const { title, role } = applicationNames({
          ...job,
          opening_title: job?.opening_title || application?.opening_title,
        });
        const summary = shortText(job?.job_summary, 100);
        const rowStatus = application ? null : readStatus(job?.public_status);
        return (
          <div className="col-12 col-lg-6" key={index}>
            <div className="bg-white px-8 pt-9 pb-7 rounded-4 mb-9 feature-cardOne-adjustments" style={{ position: "relative" }}>
              {/* Header: title + resume score */}
              <div className="d-flex align-items-center justify-content-between mb-3" style={{ paddingRight: "90px" }}>
                <h2 className="mt-n4 mb-0">
                  <Link
                    href={job?.job_title ? jobPath(job.job_title) : "/jobs"}
                    className="font-size-7 text-black-2 font-weight-bold mb-4"
                  >
                    {title}
                  </Link>
                </h2>
              </div>
              {role && <p className="font-size-4 text-gray mb-3">{role}</p>}
              {/* <div style={{ position: "absolute", top: "24px", right: "24px", zIndex: 10 }}>
                <ResumeScore score={job.custom_score} label={job.custom_label} size={88} />
              </div> */}
              {/* Application status, shown only when the API sends it */}
              {application ? (
                <ApplicationProgress
                  application={application}
                  onChanged={onApplicationsChanged}
                />
              ) : rowStatus ? (
                <ApplicationStatusView status={rowStatus} />
              ) : (
                typeof job?.[FIELDS.stage] === "string" &&
                job[FIELDS.stage].trim() !== "" && (
                  <p className="font-size-3 text-gray mb-3">
                    Status:{" "}
                    <span className="font-weight-semibold text-black-2">
                      {job[FIELDS.stage].trim()}
                    </span>
                  </p>
                )
              )}
              <JobTags workingModule={job?.working_module} employmentType={job?.employement_type} />
              {/* The summary is shown only when the job has one. */}
              {summary && <p className="mb-7 font-size-4 text-gray">{summary}</p>}
              {/* <div className="card-btn-group">
                <a
                  className="btn btn-green text-uppercase btn-medium rounded-3"
                  href="#"
                >
                  Apply Now
                </a>
                <a
                  className="btn btn-outline-mercury text-black-2 text-uppercase btn-medium rounded-3"
                  href="#"
                >
                  <i className="icon icon-bookmark-2 font-weight-bold mr-4 font-size-4"></i>{" "}
                  Save it
                </a>
              </div> */}
            </div>
          </div>
        );
      })}
      {/* Applications the list above does not show, so nothing the portal reports is lost */}
      {applicationsWithoutRow(applications, data).map((application) => {
        const { title, role } = applicationNames(application);
        return (
        <div className="col-12 col-lg-6" key={application.application}>
          <div className="bg-white px-8 pt-9 pb-7 rounded-4 mb-9 feature-cardOne-adjustments">
            <h2 className="mt-n4 mb-3">
              <Link
                href={application.job_title ? jobPath(application.job_title) : "/jobs"}
                className="font-size-7 text-black-2 font-weight-bold mb-4"
              >
                {title}
              </Link>
            </h2>
            {role && <p className="font-size-4 text-gray mb-3">{role}</p>}
            <ApplicationProgress
              application={application}
              onChanged={onApplicationsChanged}
            />
          </div>
        </div>
        );
      })}
    </>
  );
};

export default ProfileJobsCard;
